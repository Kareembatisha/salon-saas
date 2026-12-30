import { DeferBlockBehavior, TestBed } from '@angular/core/testing';
import { ACCENT_CHOICE } from '@shared/core/theme/accent.service';
import { App } from './app';
import { appConfig } from './app.config';

describe('App', () => {
  it('offers no colour choice: the platform keeps one look', () => {
    expect(appConfig.providers).toContainEqual({ provide: ACCENT_CHOICE, useValue: false });
  });

  it('renders the router outlet', async () => {
    // The toast host is deferred and has its own tests; this one is about the outlet.
    await TestBed.configureTestingModule({ imports: [App], deferBlockBehavior: DeferBlockBehavior.Manual }).compileComponents();
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).querySelector('router-outlet')).not.toBeNull();
  });
});
