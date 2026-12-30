import { Component } from '@angular/core';
import { CONCERNS } from '../../../content/landing.content';
import { Reveal } from '../../../shared/reveal';

@Component({
  selector: 'app-concerns',
  imports: [Reveal],
  templateUrl: './concerns.html',
  styleUrl: './concerns.scss',
})
export class Concerns {
  protected readonly t = CONCERNS;
}
