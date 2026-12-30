import { Directive, ElementRef, effect, inject, input } from '@angular/core';
import { prefersReducedMotion } from '../core/motion';

const DURATION_MS = 900;

/** Writes a number and, when it changes, counts to the new one. */
@Directive({ selector: '[appCountUp]' })
export class CountUp {
  readonly value = input.required<number>({ alias: 'appCountUp' });

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    let shown: number | null = null;
    const write = (n: number) => (element.textContent = n.toLocaleString('en-US'));
    effect((onCleanup) => {
      const to = this.value();
      const from = shown;
      shown = to;
      if (from === null || prefersReducedMotion() || typeof requestAnimationFrame !== 'function') {
        write(to);
        return;
      }
      const start = performance.now();
      let frame = 0;
      const tick = (now: number) => {
        const t = Math.min(Math.max((now - start) / DURATION_MS, 0), 1);
        write(Math.round(from + (to - from) * (1 - (1 - t) ** 3)));
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
      onCleanup(() => cancelAnimationFrame(frame));
    });
  }
}
