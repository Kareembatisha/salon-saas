import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '@shared/model/api-response.model';
import { Overview } from '../model/overview.model';

export interface OverviewRepository {
  get(): Observable<ApiResponse<Overview>>;
}

export const OVERVIEW_REPOSITORY = new InjectionToken<OverviewRepository>('OVERVIEW_REPOSITORY');
