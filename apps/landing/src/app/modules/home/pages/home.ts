import { Component } from '@angular/core';
import { SHOWCASES, SHOW_PRICING } from '../../../content/landing.content';
import { SiteFooter } from '../../../layout/site-footer';
import { SiteHeader } from '../../../layout/site-header';
import { WhatsappButton } from '../../../layout/whatsapp-button';
import { Pricing } from '../../plans/components/pricing';
import { Booking } from '../components/booking';
import { Concerns } from '../components/concerns';
import { DashboardPreview } from '../components/dashboard-preview';
import { Faq } from '../components/faq';
import { FeatureShowcase } from '../components/feature-showcase';
import { FinalCta } from '../components/final-cta';
import { Hero } from '../components/hero';
import { Money } from '../components/money';
import { NoShow } from '../components/noshow';
import { Proof } from '../components/proof';
import { Steps } from '../components/steps';

@Component({
  selector: 'app-home',
  imports: [SiteHeader, SiteFooter, WhatsappButton, Hero, Booking, NoShow, DashboardPreview, FeatureShowcase, Proof, Money, Concerns, Pricing, Steps, Faq, FinalCta],
  template: `
    <app-site-header />
    <app-whatsapp-button />
    <main>
      <app-hero />
      <app-booking />
      <app-noshow />
      <app-dashboard-preview />
      @for (feature of showcases; track feature.title) {
        <app-feature-showcase [feature]="feature" [alternate]="$odd" />
      }
      <app-proof />
      <app-money />
      <app-concerns />
      @if (showPricing) {
        <app-pricing />
      }
      <app-steps />
      <app-faq />
      <app-final-cta />
    </main>
    <app-site-footer />
  `,
})
export class Home {
  protected readonly showcases = SHOWCASES;
  protected readonly showPricing = SHOW_PRICING;
}
