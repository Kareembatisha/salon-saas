import { DestroyRef, Signal, inject, signal } from '@angular/core';

/** A media query as a signal. False where matchMedia is unavailable. Call in an injection context. */
export function mediaQuery(query: string): Signal<boolean> {
  const list = globalThis.matchMedia?.(query);
  const matches = signal(list?.matches ?? false);
  if (list) {
    const update = (event: MediaQueryListEvent) => matches.set(event.matches);
    list.addEventListener('change', update);
    inject(DestroyRef).onDestroy(() => list.removeEventListener('change', update));
  }
  return matches.asReadonly();
}
