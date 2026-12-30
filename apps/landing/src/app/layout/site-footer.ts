import { Component } from '@angular/core';
import { BRAND } from '@shared/brand/brand';
import { COMMON, FOOTER } from '../content/landing.content';

@Component({
  selector: 'app-site-footer',
  template: `
    <footer>
      <div class="wrap">
        <img [src]="brand.wordmark" [alt]="common.brand" width="153" height="52" />
        <!-- Become links when the legal pages are written. -->
        <span>@for (item of t.legal; track item) { <span>{{ item }}</span> }</span>
        <b>{{ t.customers }}</b>
        <small>© {{ year }} {{ common.brand }}</small>
      </div>
    </footer>
  `,
  styles: `
    footer { background: var(--lp-navy); color: var(--lp-soft); border-top: 1px solid rgba(255, 255, 255, 0.1); padding-block: 34px; font-size: 13px; }
    .wrap { display: flex; justify-content: space-between; align-items: center; gap: 20px; flex-wrap: wrap; }
    .wrap > span { display: flex; gap: 16px; }
    img { height: 52px; width: auto; }
    b { color: var(--lp-gold); }
    @media (max-width: 640px) { .wrap { justify-content: center; text-align: center; flex-direction: column; } }
  `,
})
export class SiteFooter {
  protected readonly brand = BRAND;
  protected readonly common = COMMON;
  protected readonly t = FOOTER;
  protected readonly year = new Date().getFullYear();
}
