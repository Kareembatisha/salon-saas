import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  computed,
  inject,
  isDevMode,
  linkedSignal,
  signal,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { filter, map } from 'rxjs';
import { LanguageService } from '@shared/core/i18n/language.service';
import { readPreference, savePreference } from '@shared/utils/preference';
import { SessionStore } from '@shared/core/session/session.store';
import { LayoutState, SIDEBAR } from '../layout.state';
import { SidebarAccount } from '../sidebar-account/sidebar-account';
import { NavBadges, SHELL_NAV } from '../shell';

const SECTIONS_KEY = 'sp-sidebar-sections';

@Component({
  selector: 'app-sidebar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, RouterLink, RouterLinkActive, SidebarAccount, TranslatePipe],
  templateUrl: './sidebar.html',
  styleUrls: ['./sidebar.scss', './sidebar-rail.scss', './sidebar-handle.scss'],
  host: {
    '[class.is-collapsed]': 'layout.collapsed()',
    '[class.is-open]': 'layout.drawerOpen()',
    '[class.is-dragging]': 'dragging()',
    '[style.--sidebar-w.px]': 'layout.width()',
    // A closed drawer is off screen, so it must also leave the tab order.
    '[attr.inert]': 'layout.isMobile() && !layout.drawerOpen() ? "" : null',
    '(document:click)': 'onOutside($event)',
    '(keydown.escape)': 'closeFlyout(true)',
  },
})
export class Sidebar {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly store = inject(SessionStore);
  protected readonly layout = inject(LayoutState);
  protected readonly languages = inject(LanguageService);

  private readonly nav = inject(SHELL_NAV);
  protected readonly captionKey = this.nav.captionKey;
  protected readonly account = !!this.nav.sidebarAccount;
  protected readonly devPage = isDevMode() ? this.nav.devPage : undefined;
  protected readonly workspace = computed(() => this.store.session()?.workspace);
  private readonly badges = inject(NavBadges, { optional: true });
  protected readonly counters = this.badges?.counts ?? signal<Readonly<Record<string, number>>>({}).asReadonly();
  protected readonly sections = computed(() =>
    this.nav.sections.map((section) => ({
      ...section,
      items: section.items.filter((item) => !item.permission || this.store.can(item.permission)),
    }))
      .filter((section) => section.items.length)
      .map((section) => ({
        ...section,
        total: section.items.reduce((sum, item) => sum + (this.counters()[item.id] ?? 0), 0),
      })),
  );

  private readonly router = inject(Router);
  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => this.router.url),
    ),
    { initialValue: this.router.url },
  );
  /** The section holding the open page. */
  protected readonly currentSection = computed(() => {
    const first = this.url().split(/[/?#]/)[1];
    return this.nav.sections.find((section) => section.items.some((item) => item.path === first))?.id;
  });
  /**
   * The user opens and closes sections freely, and the choice is kept. The section
   * of a newly opened page unfolds so that its link can be seen.
   */
  protected readonly openSections = linkedSignal<string | undefined, ReadonlySet<string>>({
    source: this.currentSection,
    computation: (current, previous) => {
      const open = new Set(previous?.value ?? this.savedSections());
      if (current && current !== 'home') open.add(current);
      return open;
    },
  });
  /** The section whose pages float beside the folded rail. */
  protected readonly flyout = linkedSignal<unknown, { id: string; top: number } | null>({
    source: () => [this.url(), this.layout.collapsed()],
    computation: () => null,
  });
  protected readonly flyoutSection = computed(() =>
    this.sections().find((section) => section.id === this.flyout()?.id),
  );
  private flyoutOpener: HTMLElement | null = null;

  private readonly document = inject(DOCUMENT);
  protected readonly dragging = signal(false);
  private dragStart: number | null = null;
  private dragged = false;

  constructor() {
    this.badges?.start();
    inject(DestroyRef).onDestroy(() => this.badges?.stop());
  }

  /** The app's defaults on a first visit; after that, whatever the user left. */
  private savedSections(): string[] {
    const saved = readPreference(SECTIONS_KEY);
    return saved === null ? (this.nav.openByDefault ?? []) : saved.split(',').filter(Boolean);
  }

  protected toggleSection(id: string): void {
    const open = new Set(this.openSections());
    if (!open.delete(id)) open.add(id);
    this.openSections.set(open);
    savePreference(SECTIONS_KEY, [...open].join(','));
  }

  protected toggleFlyout(id: string, event: Event): void {
    if (this.flyout()?.id === id) {
      this.closeFlyout(true);
      return;
    }
    this.flyoutOpener = event.currentTarget as HTMLElement;
    const host = this.host.nativeElement.getBoundingClientRect();
    this.flyout.set({ id, top: this.flyoutOpener.getBoundingClientRect().top - host.top });
    // The open page's link if it is in this section, otherwise the first one.
    setTimeout(() => {
      const flyout = this.host.nativeElement.querySelector('.flyout');
      (flyout?.querySelector<HTMLElement>('a.is-active') ?? flyout?.querySelector('a'))?.focus();
    });
  }

  closeFlyout(returnFocus = false): void {
    if (!this.flyout()) return;
    this.flyout.set(null);
    if (returnFocus) this.flyoutOpener?.focus();
  }

  protected onOutside(event: Event): void {
    if (!this.host.nativeElement.contains(event.target as Node)) this.closeFlyout();
  }

  protected onPointerDown(event: PointerEvent): void {
    this.dragStart = event.clientX;
    this.dragged = false;
    (event.target as HTMLElement).setPointerCapture?.(event.pointerId);
  }

  protected onPointerMove(event: PointerEvent): void {
    if (this.dragStart === null) return;
    // A few pixels of wobble is still a click.
    if (!this.dragged && Math.abs(event.clientX - this.dragStart) < 5) return;
    this.dragged = true;
    this.dragging.set(true);
    const box = this.host.nativeElement.getBoundingClientRect();
    const rtl = this.document.documentElement.dir === 'rtl';
    this.layout.resize(rtl ? box.right - event.clientX : event.clientX - box.left);
  }

  protected onPointerUp(): void {
    this.dragStart = null;
    this.dragging.set(false);
  }

  protected onHandleClick(): void {
    if (!this.dragged) this.layout.toggle();
    this.dragged = false;
  }

  /** Arrow keys do what dragging does. */
  protected onHandleKey(event: KeyboardEvent): void {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const rtl = this.document.documentElement.dir === 'rtl';
    const wider = (event.key === 'ArrowLeft') === rtl;
    if (this.layout.collapsed()) {
      if (wider) this.layout.setCollapsed(false);
      return;
    }
    const next = this.layout.width() + (wider ? 16 : -16);
    // Narrowing past the smallest width folds it into the rail.
    this.layout.resize(!wider && next < SIDEBAR.min ? 0 : next);
  }

  focusFirstLink(): void {
    this.host.nativeElement.querySelector('a')?.focus();
  }
}
