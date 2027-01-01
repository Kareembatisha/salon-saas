import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '@shared/model/api-response.model';
import { SalonCreate, SalonDetails, SalonListItem, SalonStatus, SalonUpdate, SalonsQuery } from '../model/salon.model';

export interface SalonRepository {
  /** `meta.additionalData` holds `activeCount` and `suspendedCount`. */
  list(query: SalonsQuery): Observable<ApiResponse<SalonListItem[]>>;
  byId(id: number): Observable<ApiResponse<SalonDetails>>;
  /** Creates the salon and its owner's account, with no password. */
  create(salon: SalonCreate): Observable<ApiResponse<{ id: number }>>;
  update(id: number, salon: SalonUpdate): Observable<ApiResponse<null>>;
  setStatus(id: number, status: SalonStatus): Observable<ApiResponse<null>>;
}

export const SALON_REPOSITORY = new InjectionToken<SalonRepository>('SALON_REPOSITORY');

/** The body fields the salon form shows errors under, as the API names them. */
export const SALON_FIELDS = ['NameAr', 'NameEn', 'Slug', 'Phone', 'OwnerName', 'OwnerEmail', 'RequestId'] as const;
