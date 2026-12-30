import { Component } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { PROOF, TESTIMONIALS, Testimonial } from '../../../content/landing.content';
import { Reveal } from '../../../shared/reveal';

@Component({
  selector: 'app-proof',
  imports: [Reveal],
  templateUrl: './proof.html',
  styleUrl: './proof.scss',
})
export class Proof {
  protected readonly t = PROOF;
  /** Placeholders show to the team only; visitors see this section once a real salon is quoted. */
  protected readonly placeholder = !TESTIMONIALS.length && environment.showPlaceholders;
  protected readonly quotes: readonly Testimonial[] = this.placeholder ? Array(3).fill(PROOF.placeholder) : TESTIMONIALS;
}
