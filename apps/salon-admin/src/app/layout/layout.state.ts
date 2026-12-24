import { Injectable, computed, signal } from '@angular/core';
import { mediaQuery } from '@shared/utils/media-query';
import { readPreference, savePreference } from '@shared/utils/preference';

const KEY = 'sp-sidebar';
const WIDTH_KEY = 'sp-sidebar-width';
export const SIDEBAR = { width: 248, min: 200, max: 320, snap: 150 };

/** Sidebar state shared by the header, the sidebar and the shell. */
@Injectable({ providedIn: 'root' })
export class LayoutState {
  readonly isMobile = mediaQuery('(max-width: 900px)');
  private readonly isTablet = mediaQuery('(max-width: 1280px)');
  private readonly saved = signal(readPreference(KEY));
  private readonly drawerRequested = signal(false);
  private readonly chosenWidth = signal(clamp(Number(readPreference(WIDTH_KEY)) || SIDEBAR.width));
  /** Width of the open sidebar. */
  readonly width = this.chosenWidth.asReadonly();

  /** The user's choice wins; without one, tablets start collapsed. Phones never collapse. */
  readonly collapsed = computed(() => {
    if (this.isMobile()) return false;
    const saved = this.saved();
    return saved ? saved === 'collapsed' : this.isTablet();
  });
  readonly drawerOpen = computed(() => this.isMobile() && this.drawerRequested());

  toggle(): void {
    if (this.isMobile()) {
      this.drawerRequested.update((open) => !open);
      return;
    }
    this.setCollapsed(!this.collapsed());
  }

  setCollapsed(collapsed: boolean): void {
    const next = collapsed ? 'collapsed' : 'open';
    this.saved.set(next);
    savePreference(KEY, next);
  }

  /** Dragging the handle: narrow enough snaps to the icon rail. */
  resize(width: number): void {
    if (width < SIDEBAR.snap) {
      this.setCollapsed(true);
      return;
    }
    this.setCollapsed(false);
    this.chosenWidth.set(clamp(width));
    savePreference(WIDTH_KEY, String(this.chosenWidth()));
  }

  closeDrawer(): void {
    this.drawerRequested.set(false);
  }
}

function clamp(width: number): number {
  return Math.min(SIDEBAR.max, Math.max(SIDEBAR.min, Math.round(width)));
}
