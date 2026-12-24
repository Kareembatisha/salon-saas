import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  isDevMode,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { TooltipModule } from 'primeng/tooltip';
import { LanguageService } from '@shared/core/i18n/language.service';
import { SessionStore } from '../../shared/session/session.store';
import { LayoutState, SIDEBAR } from '../layout.state';
import { NAV_SECTIONS } from '../nav.config';

@Component({
  selector: 'app-sidebar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, TranslatePipe, TooltipModule],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
  host: {
    '[class.is-collapsed]': 'layout.collapsed()',
    '[class.is-open]': 'layout.drawerOpen()',
    '[class.is-dragging]': 'dragging()',
    '[style.--sidebar-w.px]': 'layout.width()',
    // A closed drawer is off screen, so it must also leave the tab order.
    '[attr.inert]': 'layout.isMobile() && !layout.drawerOpen() ? "" : null',
  },
})
export class Sidebar {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly store = inject(SessionStore);
  protected readonly layout = inject(LayoutState);
  protected readonly languages = inject(LanguageService);

  protected readonly showDesignSystem = isDevMode();
  protected readonly salon = computed(() => this.store.session()?.salon);
  protected readonly counters = this.store.counters;
  protected readonly sections = computed(() =>
    NAV_SECTIONS.map((section) => ({
      ...section,
      items: section.items.filter((item) => this.store.can(item.permission)),
    })).filter((section) => section.items.length),
  );
  protected readonly tooltipSide = computed(() =>
    this.languages.language() === 'ar' ? 'left' : 'right',
  );

  private readonly document = inject(DOCUMENT);
  private readonly nav = viewChild.required<ElementRef<HTMLElement>>('nav');
  private readonly pill = viewChild.required<ElementRef<HTMLElement>>('pill');
  /** Bumped whenever a link gains or loses the active state. */
  protected readonly activeChanged = signal(0);
  protected readonly dragging = signal(false);
  private dragStart: number | null = null;
  private dragged = false;

  constructor() {
    afterRenderEffect(() => {
      this.activeChanged();
      this.sections();
      this.layout.collapsed();
      this.layout.width();
      this.languages.language();
      this.placePill();
    });
    // The list also moves while the width animates and when translations arrive.
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(() => this.placePill());
      observer.observe(this.nav().nativeElement);
      for (const list of this.nav().nativeElement.querySelectorAll('ul')) observer.observe(list);
      destroyRef.onDestroy(() => observer.disconnect());
    });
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

  private placePill(): void {
    const pill = this.pill().nativeElement;
    const active = this.nav().nativeElement.querySelector<HTMLElement>('a.is-active');
    pill.hidden = !active;
    if (!active) return;
    // The first placement appears in place; only later moves glide.
    const first = !pill.style.translate;
    if (first) pill.style.transition = 'none';
    pill.style.width = `${active.offsetWidth}px`;
    pill.style.height = `${active.offsetHeight}px`;
    pill.style.translate = `${active.offsetLeft}px ${active.offsetTop}px`;
    if (first) {
      void pill.offsetWidth; // apply the position before transitions return
      pill.style.transition = '';
    }
  }

  focusFirstLink(): void {
    this.host.nativeElement.querySelector('a')?.focus();
  }
}
