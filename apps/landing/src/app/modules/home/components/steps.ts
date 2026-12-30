import { Component } from '@angular/core';
import { STEPS } from '../../../content/landing.content';
import { Reveal } from '../../../shared/reveal';

@Component({
  selector: 'app-steps',
  imports: [Reveal],
  templateUrl: './steps.html',
  styleUrl: './steps.scss',
})
export class Steps {
  protected readonly t = STEPS;
}
