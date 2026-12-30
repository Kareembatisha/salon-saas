import { DestroyRef, afterNextRender, inject } from '@angular/core';

export const prefersReducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Runs `update` once in the browser, then on every scroll and resize, at most once a frame. */
export function onScrollFrame(update: () => void): void {
  const destroyRef = inject(DestroyRef);
  afterNextRender(() => {
    let queued = false;
    const request = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        update();
      });
    };
    addEventListener('scroll', request, { passive: true });
    addEventListener('resize', request);
    destroyRef.onDestroy(() => {
      removeEventListener('scroll', request);
      removeEventListener('resize', request);
    });
    request();
  });
}
