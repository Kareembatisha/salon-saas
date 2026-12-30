import { Component, input } from '@angular/core';
import { GAIN_LABEL, Showcase } from '../../../content/landing.content';
import { Reveal } from '../../../shared/reveal';
import { ScrollProgress } from '../../../shared/scroll-effects';

@Component({
  selector: 'app-feature-showcase',
  imports: [Reveal, ScrollProgress],
  templateUrl: './feature-showcase.html',
  styleUrl: './feature-showcase.scss',
})
export class FeatureShowcase {
  readonly feature = input.required<Showcase>();
  /** Every other one: tinted background, image on the other side. */
  readonly alternate = input(false);
  protected readonly gainLabel = GAIN_LABEL;
}
