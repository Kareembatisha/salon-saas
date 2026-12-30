import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '@shared/model/api-response.model';
import { SalonDetails, SalonListItem, SalonsQuery } from '../model/salon.model';

export interface SalonRepository {
  /** `meta.additionalData` holds a count per status. */
  list(query: SalonsQuery): Observable<ApiResponse<SalonListItem[]>>;
  byId(id: number): Observable<ApiResponse<SalonDetails>>;
  approve(id: number): Observable<ApiResponse<null>>;
  reject(id: number, reason: string): Observable<ApiResponse<null>>;
  suspend(id: number): Observable<ApiResponse<null>>;
  reactivate(id: number): Observable<ApiResponse<null>>;
  grantFreeMonths(id: number, months: number): Observable<ApiResponse<null>>;
}

export const SALON_REPOSITORY = new InjectionToken<SalonRepository>('SALON_REPOSITORY');
