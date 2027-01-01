import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_CONFIG } from '@shared/core/http/api-config';
import { ApiResponse } from '@shared/model/api-response.model';
import { toParams } from '@shared/utils/query';
import { JoinRequest, RequestStatus, RequestsQuery } from '../model/request.model';
import { RequestRepository } from './request.repository';

@Injectable({ providedIn: 'root' })
export class RequestApiRepository implements RequestRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_CONFIG).apiUrl}/platform/salon-requests`;

  list(query: RequestsQuery) {
    return this.http.get<ApiResponse<JoinRequest[]>>(this.url, { params: toParams(query) });
  }

  setStatus(id: number, status: RequestStatus) {
    return this.http.patch<ApiResponse<null>>(`${this.url}/${id}`, { status });
  }

  remove(ids: number[]) {
    return this.http.delete<ApiResponse<null>>(this.url, { body: { ids } });
  }
}
