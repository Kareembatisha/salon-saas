import { Directive, ElementRef, inject, input, numberAttribute } from '@angular/core';
import { onScrollFrame, prefersReducedMotion } from '../core/motion';

/** Sets `--p` from 0 to 1 as the element climbs the screen. */
@Directive({ selector: '[appScrollProgress]' })
export class ScrollProgress {
  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    onScrollFrame(() => {
      if (prefersReducedMotion()) return;
      const progress = (innerHeight - element.getBoundingClientRect().top) / (innerHeight * 0.7);
      element.style.setProperty('--p', Math.min(Math.max(progress, 0), 1).toFixed(3));
    });
  }
}

/** Sets `--shift`, a fraction of the scrolled distance. */
@Directive({ selector: '[appParallax]' })
export class Parallax {
  readonly speed = input.required({ alias: 'appParallax', transform: numberAttribute });

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    onScrollFrame(() => {
      if (prefersReducedMotion()) return;
      element.style.setProperty('--shift', `${Math.min(scrollY, innerHeight * 1.2) * this.speed()}px`);
    });
  }
}
