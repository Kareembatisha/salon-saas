import { Injectable, inject } from '@angular/core';
import { ListService } from '@shared/core/list/list-service';
import { Plan, PlanPayload, PlansQuery } from '../model/plan.model';
import { PLAN_REPOSITORY } from '../repository/plan.repository';

@Injectable({ providedIn: 'root' })
export class PlansService extends ListService<Plan, PlansQuery> {
  private readonly repository = inject(PLAN_REPOSITORY);

  protected fetch(query: PlansQuery) {
    return this.repository.list(query);
  }

  /** Every plan, for another page's filter; the open list is left as it is. */
  all() {
    return this.repository.list({ pageNumber: 1, pageSize: 100 });
  }

  create(payload: PlanPayload) {
    return this.mutate(this.repository.create(payload), 'PLANS.CREATED');
  }

  update(id: number, payload: PlanPayload) {
    return this.mutate(this.repository.update(id, payload), 'PLANS.UPDATED');
  }

  toggleStatus(plan: Plan) {
    return this.mutate(this.repository.toggleStatus(plan.id), plan.isActive ? 'PLANS.DEACTIVATED' : 'PLANS.ACTIVATED');
  }

  delete(id: number) {
    return this.mutate(this.repository.delete([id]), 'PLANS.DELETED', true);
  }
}
