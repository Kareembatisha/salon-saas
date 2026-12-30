import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_CONFIG } from '@shared/core/http/api-config';
import { ApiResponse } from '@shared/model/api-response.model';
import { toParams } from '@shared/utils/query';
import { Statistics } from '../model/statistics.model';
import { StatisticsRepository } from './statistics.repository';

@Injectable({ providedIn: 'root' })
export class StatisticsApiRepository implements StatisticsRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_CONFIG).apiUrl}/platform/statistics`;

  get(months: number) {
    return this.http.get<ApiResponse<Statistics>>(this.url, { params: toParams({ months }) });
  }
}
