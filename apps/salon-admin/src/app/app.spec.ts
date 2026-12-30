import { DeferBlockBehavior, TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  it('renders the router outlet', async () => {
    // The toast host is deferred and has its own tests; this one is about the outlet.
    await TestBed.configureTestingModule({ imports: [App], deferBlockBehavior: DeferBlockBehavior.Manual }).compileComponents();
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).querySelector('router-outlet')).not.toBeNull();
  });
});
