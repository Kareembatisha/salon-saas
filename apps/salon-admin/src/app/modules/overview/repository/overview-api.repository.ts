import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_CONFIG } from '@shared/core/http/api-config';
import { ApiResponse } from '@shared/model/api-response.model';
import { toParams } from '@shared/utils/query';
import { OverviewCounters, OverviewData } from '../model/overview.model';
import { OverviewRepository } from './overview.repository';

@Injectable({ providedIn: 'root' })
export class OverviewApiRepository implements OverviewRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_CONFIG).apiUrl}/overview`;

  get(branchId: number) {
    return this.http.get<ApiResponse<OverviewData>>(this.url, { params: toParams({ branchId }) });
  }

  counters(branchId?: number) {
    return this.http.get<ApiResponse<OverviewCounters>>(`${this.url}/counters`, { params: toParams({ branchId }) });
  }
}
