import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_CONFIG } from '@shared/core/http/api-config';
import { ApiResponse } from '@shared/model/api-response.model';
import { toParams } from '@shared/utils/query';
import { OfferListItem, OfferPayload, OffersQuery } from '../model/offer.model';
import { toOfferFormData } from '../utils/offer-form-data';
import { OfferRepository } from './offer.repository';

@Injectable({ providedIn: 'root' })
export class OfferApiRepository implements OfferRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_CONFIG).apiUrl}/offers`;

  list(query: OffersQuery) {
    return this.http.get<ApiResponse<OfferListItem[]>>(this.url, { params: toParams(query) });
  }

  create(payload: OfferPayload) {
    return this.http.post<ApiResponse<number>>(this.url, toOfferFormData(payload));
  }

  update(id: number, payload: OfferPayload) {
    return this.http.put<ApiResponse<null>>(`${this.url}/${id}`, toOfferFormData(payload));
  }

  toggleStatus(id: number) {
    return this.http.patch<ApiResponse<null>>(`${this.url}/${id}/toggle-status`, null);
  }

  delete(ids: number[]) {
    return this.http.delete<ApiResponse<null>>(this.url, { body: { ids } });
  }
}
