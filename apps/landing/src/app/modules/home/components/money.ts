import { Component } from '@angular/core';
import { MONEY } from '../../../content/landing.content';
import { Icon } from '../../../shared/icon';
import { Reveal } from '../../../shared/reveal';

@Component({
  selector: 'app-money',
  imports: [Icon, Reveal],
  templateUrl: './money.html',
  styleUrl: './money.scss',
})
export class Money {
  protected readonly t = MONEY;
}
