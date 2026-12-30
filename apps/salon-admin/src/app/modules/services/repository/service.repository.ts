import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '@shared/model/api-response.model';
import { AdjustPricesPayload, CopyPricesPayload, ServiceDetails, ServiceListItem, ServicePayload, ServicesQuery } from '../model/service.model';

export interface ServiceRepository {
  /** `meta.additionalData` holds `total`, `active` and `unpriced`. */
  list(query: ServicesQuery): Observable<ApiResponse<ServiceListItem[]>>;
  byId(id: number): Observable<ApiResponse<ServiceDetails>>;
  create(payload: ServicePayload): Observable<ApiResponse<number>>;
  update(id: number, payload: ServicePayload): Observable<ApiResponse<null>>;
  delete(ids: number[]): Observable<ApiResponse<null>>;
  setStatus(id: number, branchIds: number[], isActive: boolean): Observable<ApiResponse<null>>;
  copyPrices(payload: CopyPricesPayload): Observable<ApiResponse<null>>;
  adjustPrices(payload: AdjustPricesPayload): Observable<ApiResponse<null>>;
}

export const SERVICE_REPOSITORY = new InjectionToken<ServiceRepository>('SERVICE_REPOSITORY');
