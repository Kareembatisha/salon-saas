import { Component, afterNextRender, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { COMMON, PRICING } from '../../../content/landing.content';
import { whatsappUrl } from '../../../core/whatsapp';
import { CountUp } from '../../../shared/count-up';
import { Reveal } from '../../../shared/reveal';
import { BillingPeriod } from '../model/public-plan.model';
import { PublicPlansService } from '../service/public-plans.service';
import { planAudience, planLines } from '../utils/plan-card';

@Component({
  selector: 'app-pricing',
  imports: [RouterLink, Reveal, CountUp],
  templateUrl: './pricing.html',
  styleUrl: './pricing.scss',
})
export class Pricing {
  private readonly service = inject(PublicPlansService);
  protected readonly t = PRICING;
  protected readonly common = COMMON;
  protected readonly help = whatsappUrl(COMMON.whatsappMessage);
  protected readonly status = computed(() => this.service.view().status);
  protected readonly period = signal<BillingPeriod>('month');
  protected readonly cards = computed(() => {
    const { plans } = this.service.view();
    const yearly = this.period() === 'year';
    return plans.map((plan, i) => ({
      id: plan.id,
      name: plan.nameAr,
      audience: planAudience(plan),
      price: yearly ? plan.yearlyPrice : plan.monthlyPrice,
      lines: planLines(plan, plans[i - 1]),
      featured: plans.length === 3 && i === 1,
      anchor: i === 0 && !yearly,
    }));
  });

  constructor() {
    // Prices are read in the browser: a prerendered price would go stale, and the build has no API.
    afterNextRender(() => this.service.load());
  }

  protected reload(): void {
    this.service.load();
  }
}
