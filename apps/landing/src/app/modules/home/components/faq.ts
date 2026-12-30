import { Component, signal } from '@angular/core';
import { FAQ } from '../../../content/landing.content';
import { Reveal } from '../../../shared/reveal';

@Component({
  selector: 'app-faq',
  imports: [Reveal],
  templateUrl: './faq.html',
  styleUrl: './faq.scss',
})
export class Faq {
  protected readonly t = FAQ;
  protected readonly open = signal<ReadonlySet<number>>(new Set([0]));

  protected toggle(index: number): void {
    this.open.update((open) => {
      const next = new Set(open);
      if (!next.delete(index)) next.add(index);
      return next;
    });
  }
}
