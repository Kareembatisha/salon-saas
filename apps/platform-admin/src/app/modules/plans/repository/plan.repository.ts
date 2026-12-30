import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '@shared/model/api-response.model';
import { Plan, PlanPayload, PlansQuery } from '../model/plan.model';

export interface PlanRepository {
  list(query: PlansQuery): Observable<ApiResponse<Plan[]>>;
  create(payload: PlanPayload): Observable<ApiResponse<number>>;
  update(id: number, payload: PlanPayload): Observable<ApiResponse<null>>;
  toggleStatus(id: number): Observable<ApiResponse<null>>;
  delete(ids: number[]): Observable<ApiResponse<null>>;
}

export const PLAN_REPOSITORY = new InjectionToken<PlanRepository>('PLAN_REPOSITORY');
