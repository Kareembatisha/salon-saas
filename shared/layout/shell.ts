import { InjectionToken, Signal } from '@angular/core';

export interface NavTab {
  /** Route path, without the leading slash. */
  path: string;
  labelKey: string;
  /** Needed on top of the item's own permission. */
  permission?: string;
}

export interface NavItem {
  id: string;
  path: string;
  labelKey: string;
  icon: string;
  /** Left out: open to everyone this dashboard lets in. */
  permission?: string;
  /** Sub-pages, shown as tabs inside the page and not as sidebar entries. */
  tabs?: NavTab[];
}

export interface NavSection {
  id: string;
  labelKey?: string;
  /** Stands for the section on the folded rail. */
  icon?: string;
  items: NavItem[];
}

/** What one dashboard's sidebar holds. */
export interface ShellNav {
  sections: NavSection[];
  /** A line under the brand name, saying which dashboard this is. */
  captionKey?: string;
  /** The signed-in user sits at the foot of the sidebar, not in the desktop header. */
  sidebarAccount?: boolean;
  /** Sections open on a first visit. */
  openByDefault?: string[];
  /** A page for developers, linked at the bottom in development builds. */
  devPage?: { path: string; icon: string; labelKey: string };
}

export const SHELL_NAV = new InjectionToken<ShellNav>('SHELL_NAV');

/** The numbers beside sidebar entries. An app without any leaves it unprovided. */
export abstract class NavBadges {
  /** Keyed by sidebar item id. */
  abstract readonly counts: Signal<Readonly<Record<string, number>>>;
  abstract start(): void;
  abstract stop(): void;
}
