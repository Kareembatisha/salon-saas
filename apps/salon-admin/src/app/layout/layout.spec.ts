import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import { MOCK_SESSION } from '../mock/session.mock';
import { OVERVIEW_REPOSITORY } from '../modules/overview/repository/overview.repository';
import { SessionStore } from '@shared/core/session/session.store';
import { LayoutState } from '@shared/layout/layout.state';
import { NavBadges, SHELL_NAV } from '@shared/layout/shell';
import { Sidebar } from '@shared/layout/sidebar/sidebar';
import { BadgeCountersService } from '../modules/overview/service/badge-counters.service';
import { SALON_NAV } from './nav.config';

/** Pretends the screen is `width` pixels wide. */
function screen(width: number): void {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: width <= Number(/\d+/.exec(query)![0]),
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

describe('layout', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.unstubAllGlobals());

  it('starts collapsed on a tablet and then remembers the choice', () => {
    screen(1100);
    const layout = TestBed.inject(LayoutState);
    expect(layout.collapsed()).toBe(true);
    layout.toggle();
    expect(layout.collapsed()).toBe(false);
    expect(localStorage.getItem('sp-sidebar')).toBe('open');
  });

  it('opens a drawer on a phone instead of collapsing', () => {
    screen(400);
    const layout = TestBed.inject(LayoutState);
    layout.toggle();
    expect(layout.drawerOpen()).toBe(true);
    expect(layout.collapsed()).toBe(false);
  });

  it('snaps to the rail when dragged narrow and keeps the width within bounds', () => {
    screen(1600);
    const layout = TestBed.inject(LayoutState);
    layout.resize(900);
    expect(layout.width()).toBe(320);
    layout.resize(100);
    expect(layout.collapsed()).toBe(true);
    layout.resize(260);
    expect(layout.collapsed()).toBe(false);
    expect(localStorage.getItem('sp-sidebar-width')).toBe('260');
  });

  async function sidebar(permissions = ['Booking.View']) {
    const data = { todayBookingsCount: 12, cardRefundIssuesCount: 2, lowRatingsCount: 3 };
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideTranslateService(),
        { provide: OVERVIEW_REPOSITORY, useValue: { counters: () => of({ data }) } },
        { provide: SHELL_NAV, useValue: SALON_NAV },
        { provide: NavBadges, useExisting: BadgeCountersService },
      ],
    });
    const store = TestBed.inject(SessionStore);
    store.start({ ...MOCK_SESSION, permissions });
    const fixture = TestBed.createComponent(Sidebar);
    await fixture.whenStable();
    return { fixture, element: fixture.nativeElement as HTMLElement };
  }

  it('lists only what the user may open, as real links', async () => {
    screen(1600);
    const { element } = await sidebar();
    const links = [...element.querySelectorAll('nav a')].map((a) => a.getAttribute('href'));
    expect(links).toEqual(['/bookings', '/card-refunds']);
  });

  it('badges a folded section with the sum of its pages', async () => {
    screen(1600);
    const { fixture, element } = await sidebar();
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
    expect(element.querySelector('nav a .link__badge')?.textContent).toBe('12');
    element.querySelector<HTMLButtonElement>('.nav__title')!.click();
    await fixture.whenStable();
    // Folded pages stay rendered for the animation, but cannot be reached.
    expect(element.querySelector('.nav__fold.is-closed')?.hasAttribute('inert')).toBe(true);
    expect(element.querySelector('.nav__total')?.textContent).toBe('14');
  });

  it('lets several sections stay open and remembers them', async () => {
    screen(1600);
    const { fixture, element } = await sidebar(['Booking.View', 'Branch.View']);
    const [bookings, salon] = [...element.querySelectorAll<HTMLButtonElement>('.nav__title')];
    salon.click();
    await fixture.whenStable();
    expect(bookings.getAttribute('aria-expanded')).toBe('true');
    expect(salon.getAttribute('aria-expanded')).toBe('true');
    expect(localStorage.getItem('sp-sidebar-sections')).toBe('bookings,salon');
  });

  it('opens a section beside the folded rail', async () => {
    screen(1100);
    const { fixture, element } = await sidebar();
    element.querySelector<HTMLButtonElement>('.rail__item')!.click();
    await fixture.whenStable();
    expect(element.querySelectorAll('.flyout a').length).toBe(2);
  });

  it('takes a closed drawer out of the tab order', async () => {
    screen(400);
    const { fixture, element } = await sidebar();
    expect(element.hasAttribute('inert')).toBe(true);
    TestBed.inject(LayoutState).toggle();
    await fixture.whenStable();
    expect(element.hasAttribute('inert')).toBe(false);
  });
});
