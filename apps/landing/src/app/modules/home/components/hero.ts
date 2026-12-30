import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { COMMON, HERO } from '../../../content/landing.content';
import { Icon } from '../../../shared/icon';
import { Parallax } from '../../../shared/scroll-effects';

@Component({
  selector: 'app-hero',
  imports: [RouterLink, Icon, Parallax],
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
})
export class Hero {
  protected readonly t = HERO;
  protected readonly common = COMMON;
}
