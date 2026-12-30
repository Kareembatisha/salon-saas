import { isPlatformBrowser } from '@angular/common';
import { Component, Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map, timer } from 'rxjs';
import { prefersReducedMotion } from './motion';

/** Long enough for the wipe to cover the screen. */
const COVER_MS = 480;

@Injectable({ providedIn: 'root' })
export class PageWipe {
  readonly run = signal(0);
}

/** The diagonal wipe between pages: covers the old page before the new one shows. */
export const wipeGuard: CanActivateFn = () => {
  const wipe = inject(PageWipe);
  const browser = isPlatformBrowser(inject(PLATFORM_ID));
  if (!browser || !inject(Router).navigated || prefersReducedMotion()) return true;
  wipe.run.update((n) => n + 1);
  return timer(COVER_MS).pipe(map(() => true));
};

@Component({
  selector: 'app-page-wipe',
  template: `@for (n of [wipe.run()]; track n) { @if (n) { <div class="wipe" aria-hidden="true"></div> } }`,
  styles: `
    .wipe { position: fixed; inset: -5% -30%; z-index: 60; background: var(--lp-gold); box-shadow: -18vw 0 0 var(--lp-blue); pointer-events: none; transform: translateX(-140%) skewX(-12deg); animation: wipe 1s cubic-bezier(0.7, 0, 0.25, 1); }
    @keyframes wipe { 0% { transform: translateX(130%) skewX(-12deg); } 45%, 55% { transform: translateX(0) skewX(-12deg); } 100% { transform: translateX(-140%) skewX(-12deg); } }
  `,
})
export class PageWipeComponent {
  protected readonly wipe = inject(PageWipe);
}
