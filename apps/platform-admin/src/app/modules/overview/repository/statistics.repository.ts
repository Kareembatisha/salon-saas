import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '@shared/model/api-response.model';
import { Statistics } from '../model/statistics.model';

export interface StatisticsRepository {
  get(months: number): Observable<ApiResponse<Statistics>>;
}

export const STATISTICS_REPOSITORY = new InjectionToken<StatisticsRepository>('STATISTICS_REPOSITORY');
