import { Injectable } from '@angular/core';
import { createDb } from './db';

/** One copy for every mock, so approving a salon shows on the home page too. */
@Injectable({ providedIn: 'root' })
export class PlatformDb {
  readonly data = createDb();

  /** How many salons are on a plan. Refused and waiting ones are on none. */
  salonsOn(planId: number): number {
    const plan = this.data.plans.find((item) => item.id === planId);
    return plan ? this.data.salons.filter((salon) => salon.planNameEn === plan.nameEn).length : 0;
  }
}
