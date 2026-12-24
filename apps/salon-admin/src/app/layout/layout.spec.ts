import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { MOCK_SESSION } from '../mock/session.mock';
import { SessionStore } from '../shared/session/session.store';
import { LayoutState } from './layout.state';
import { Sidebar } from './sidebar/sidebar';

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

  async function sidebar() {
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideTranslateService()] });
    const store = TestBed.inject(SessionStore);
    store.start({ ...MOCK_SESSION, permissions: ['booking.view'] });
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

  it('takes a closed drawer out of the tab order', async () => {
    screen(400);
    const { fixture, element } = await sidebar();
    expect(element.hasAttribute('inert')).toBe(true);
    TestBed.inject(LayoutState).toggle();
    await fixture.whenStable();
    expect(element.hasAttribute('inert')).toBe(false);
  });
});
