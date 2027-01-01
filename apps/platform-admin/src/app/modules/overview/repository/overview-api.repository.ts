import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_CONFIG } from '@shared/core/http/api-config';
import { ApiResponse } from '@shared/model/api-response.model';
import { Overview } from '../model/overview.model';
import { OverviewRepository } from './overview.repository';

@Injectable({ providedIn: 'root' })
export class OverviewApiRepository implements OverviewRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_CONFIG).apiUrl}/platform/overview`;

  get() {
    return this.http.get<ApiResponse<Overview>>(this.url);
  }
}
