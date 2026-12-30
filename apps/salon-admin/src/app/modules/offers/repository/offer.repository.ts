import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '@shared/model/api-response.model';
import { OfferListItem, OfferPayload, OffersQuery } from '../model/offer.model';

export interface OfferRepository {
  list(query: OffersQuery): Observable<ApiResponse<OfferListItem[]>>;
  create(payload: OfferPayload): Observable<ApiResponse<number>>;
  update(id: number, payload: OfferPayload): Observable<ApiResponse<null>>;
  /** Stops a running offer, or runs a stopped one again. */
  toggleStatus(id: number): Observable<ApiResponse<null>>;
  delete(ids: number[]): Observable<ApiResponse<null>>;
}

export const OFFER_REPOSITORY = new InjectionToken<OfferRepository>('OFFER_REPOSITORY');
