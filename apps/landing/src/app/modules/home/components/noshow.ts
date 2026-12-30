import { Component } from '@angular/core';
import { NO_SHOW } from '../../../content/landing.content';
import { Reveal } from '../../../shared/reveal';

@Component({
  selector: 'app-noshow',
  imports: [Reveal],
  templateUrl: './noshow.html',
  styleUrl: './noshow.scss',
})
export class NoShow {
  protected readonly t = NO_SHOW;
}
