import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BRAND } from '@shared/brand/brand';
import { environment } from '../../environments/environment';
import { COMMON, NAV } from '../content/landing.content';
import { onScrollFrame } from '../core/motion';
import { Icon } from '../shared/icon';

@Component({
  selector: 'app-site-header',
  imports: [RouterLink, Icon],
  templateUrl: './site-header.html',
  styleUrl: './site-header.scss',
})
export class SiteHeader {
  protected readonly brand = BRAND;
  protected readonly common = COMMON;
  protected readonly nav = NAV;
  protected readonly loginUrl = environment.salonLoginUrl;
  protected readonly stuck = signal(false);
  protected readonly menuOpen = signal(false);
  protected readonly current = signal('');

  constructor() {
    onScrollFrame(() => {
      this.stuck.set(scrollY > 40);
      const passed = NAV.filter(({ id }) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < innerHeight * 0.4);
      this.current.set(passed.at(-1)?.id ?? '');
    });
  }
}
