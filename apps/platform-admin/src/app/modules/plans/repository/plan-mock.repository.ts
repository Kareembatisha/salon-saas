import { Injectable, inject } from '@angular/core';
import { matches, mockFailure, reply, replyPage } from '@shared/mock/mock-responses';
import { PlatformDb } from '../../../mock/platform-db';
import { Plan, PlanPayload, PlansQuery } from '../model/plan.model';
import { PlanRepository } from './plan.repository';

/** Behaves like the platform's plan endpoints. */
@Injectable({ providedIn: 'root' })
export class PlanMockRepository implements PlanRepository {
  private readonly db = inject(PlatformDb);
  private readonly fail = mockFailure();

  list(query: PlansQuery) {
    const rows = this.db.data.plans
      .filter((plan) => matches(query.search, plan.nameAr, plan.nameEn))
      .map((plan) => ({ ...plan, salonsCount: this.db.salonsOn(plan.id) }));
    return replyPage<Plan>(rows, query);
  }

  create(payload: PlanPayload) {
    if (this.taken(payload)) return this.duplicate();
    const id = Math.max(0, ...this.db.data.plans.map((plan) => plan.id)) + 1;
    this.db.data.plans.push({ ...payload, id, isActive: true, salonsCount: 0 });
    return reply(id);
  }

  update(id: number, payload: PlanPayload) {
    const plan = this.db.data.plans.find((item) => item.id === id);
    if (!plan) return this.fail(404, 'Not found.');
    if (this.taken(payload, id)) return this.duplicate();
    // Salons keep the price they subscribed at.
    Object.assign(plan, payload);
    return reply(null);
  }

  toggleStatus(id: number) {
    const plan = this.db.data.plans.find((item) => item.id === id);
    if (!plan) return this.fail(404, 'Not found.');
    plan.isActive = !plan.isActive;
    return reply(null);
  }

  delete(ids: number[]) {
    if (ids.some((id) => this.db.salonsOn(id) > 0)) return this.fail(409, 'A plan with subscribed salons cannot be deleted.');
    this.db.data.plans.splice(0, this.db.data.plans.length, ...this.db.data.plans.filter((plan) => !ids.includes(plan.id)));
    return reply(null);
  }

  private taken({ nameAr, nameEn }: PlanPayload, except?: number): boolean {
    return this.db.data.plans.some(
      (plan) => plan.id !== except && (plan.nameAr === nameAr || plan.nameEn.toLowerCase() === nameEn.toLowerCase()),
    );
  }

  private duplicate() {
    return this.fail(400, 'A plan with this name already exists.', { nameAr: 'A plan with this name already exists.' });
  }
}
