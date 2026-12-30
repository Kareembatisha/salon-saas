import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_CONFIG } from '@shared/core/http/api-config';
import { ApiResponse } from '@shared/model/api-response.model';
import { toParams } from '@shared/utils/query';
import { Plan, PlanPayload, PlansQuery } from '../model/plan.model';
import { PlanRepository } from './plan.repository';

@Injectable({ providedIn: 'root' })
export class PlanApiRepository implements PlanRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_CONFIG).apiUrl}/platform/plans`;

  list(query: PlansQuery) {
    return this.http.get<ApiResponse<Plan[]>>(this.url, { params: toParams(query) });
  }

  create(payload: PlanPayload) {
    return this.http.post<ApiResponse<number>>(this.url, payload);
  }

  update(id: number, payload: PlanPayload) {
    return this.http.put<ApiResponse<null>>(`${this.url}/${id}`, payload);
  }

  toggleStatus(id: number) {
    return this.http.patch<ApiResponse<null>>(`${this.url}/${id}/toggle-status`, null);
  }

  delete(ids: number[]) {
    return this.http.delete<ApiResponse<null>>(this.url, { body: { ids } });
  }
}
