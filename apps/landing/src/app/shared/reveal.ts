import { DestroyRef, Directive, ElementRef, afterNextRender, inject } from '@angular/core';

/** Adds `in` the first time the element reaches the screen; styles do the rest. */
@Directive({ selector: '[appReveal]' })
export class Reveal {
  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (typeof IntersectionObserver !== 'function') return element.classList.add('in');
      const seen = new IntersectionObserver(
        ([entry]) => {
          if (!entry?.isIntersecting) return;
          element.classList.add('in');
          seen.disconnect();
        },
        { threshold: 0.18 },
      );
      seen.observe(element);
      destroyRef.onDestroy(() => seen.disconnect());
    });
  }
}
