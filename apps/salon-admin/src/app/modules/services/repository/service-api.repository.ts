import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_CONFIG } from '@shared/core/http/api-config';
import { ApiResponse } from '@shared/model/api-response.model';
import { toParams } from '@shared/utils/query';
import { AdjustPricesPayload, CopyPricesPayload, ServiceDetails, ServiceListItem, ServicePayload, ServicesQuery } from '../model/service.model';
import { ServiceRepository } from './service.repository';

@Injectable({ providedIn: 'root' })
export class ServiceApiRepository implements ServiceRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_CONFIG).apiUrl}/services`;

  list(query: ServicesQuery) {
    return this.http.get<ApiResponse<ServiceListItem[]>>(this.url, { params: toParams(query) });
  }

  byId(id: number) {
    return this.http.get<ApiResponse<ServiceDetails>>(`${this.url}/${id}`);
  }

  create(payload: ServicePayload) {
    return this.http.post<ApiResponse<number>>(this.url, payload);
  }

  update(id: number, payload: ServicePayload) {
    return this.http.put<ApiResponse<null>>(`${this.url}/${id}`, payload);
  }

  delete(ids: number[]) {
    return this.http.delete<ApiResponse<null>>(this.url, { body: { ids } });
  }

  setStatus(id: number, branchIds: number[], isActive: boolean) {
    return this.http.patch<ApiResponse<null>>(`${this.url}/${id}/branches/status`, { branchIds, isActive });
  }

  copyPrices(payload: CopyPricesPayload) {
    return this.http.post<ApiResponse<null>>(`${this.url}/copy-prices`, payload);
  }

  adjustPrices(payload: AdjustPricesPayload) {
    return this.http.post<ApiResponse<null>>(`${this.url}/adjust-prices`, payload);
  }
}
