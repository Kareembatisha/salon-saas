import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '@shared/model/api-response.model';
import { OverviewCounters, OverviewData } from '../model/overview.model';

export interface OverviewRepository {
  /** One branch at a time; there is no "all branches". */
  get(branchId: number): Observable<ApiResponse<OverviewData>>;
  /** No branch means all of them. */
  counters(branchId?: number): Observable<ApiResponse<OverviewCounters>>;
}

export const OVERVIEW_REPOSITORY = new InjectionToken<OverviewRepository>('OVERVIEW_REPOSITORY');
