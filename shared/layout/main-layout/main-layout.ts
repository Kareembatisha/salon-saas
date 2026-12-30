import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterRenderEffect,
  computed,
  inject,
  viewChild,
} from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Router, RouterOutlet } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { Header } from '../header/header';
import { LayoutState } from '../layout.state';
import { Sidebar } from '../sidebar/sidebar';

/** The shell: sidebar, header and the routed page. Only the page area scrolls. */
@Component({
  selector: 'app-main-layout',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, TranslatePipe, Header, Sidebar],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss',
  host: {
    '(document:keydown.escape)': 'layout.closeDrawer()',
    '(document:keydown)': 'onShortcut($event)',
  },
})
export class MainLayout {
  private readonly router = inject(Router);
  protected readonly layout = inject(LayoutState);
  private readonly sidebar = viewChild.required(Sidebar);
  private readonly header = viewChild.required(Header);
  private readonly content = viewChild.required<ElementRef<HTMLElement>>('content');
  protected readonly loading = computed(() => !!this.router.currentNavigation());

  constructor() {
    // Outside the shell (sign-in) the tab goes back to the app's own name.
    const title = inject(Title);
    const appName = title.getTitle();
    inject(DestroyRef).onDestroy(() => title.setTitle(appName));
    let wasOpen = false;
    // Focus follows the drawer: into it when it opens, back to its button when it closes.
    afterRenderEffect(() => {
      const open = this.layout.drawerOpen();
      if (open) this.sidebar().focusFirstLink();
      else if (wasOpen) this.header().focusMenuButton();
      wasOpen = open;
    });
  }

  /** Ctrl/⌘ + B folds the sidebar. Matched by key position, so it works on an Arabic keyboard. */
  protected onShortcut(event: KeyboardEvent): void {
    if (!(event.ctrlKey || event.metaKey) || event.code !== 'KeyB') return;
    event.preventDefault();
    this.layout.toggle();
  }

  protected scrollToTop(): void {
    this.content().nativeElement.scrollTop = 0;
  }

  protected focusContent(event: Event): void {
    event.preventDefault();
    this.content().nativeElement.focus();
  }
}
