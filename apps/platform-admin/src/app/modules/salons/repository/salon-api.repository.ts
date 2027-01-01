import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_CONFIG } from '@shared/core/http/api-config';
import { INLINE_FIELDS } from '@shared/core/interceptors/error.interceptor';
import { ApiResponse } from '@shared/model/api-response.model';
import { toParams } from '@shared/utils/query';
import { SalonCreate, SalonDetails, SalonListItem, SalonStatus, SalonUpdate, SalonsQuery } from '../model/salon.model';
import { SALON_FIELDS, SalonRepository } from './salon.repository';

const inForm = () => ({ context: new HttpContext().set(INLINE_FIELDS, SALON_FIELDS) });

@Injectable({ providedIn: 'root' })
export class SalonApiRepository implements SalonRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_CONFIG).apiUrl}/platform/salons`;

  list(query: SalonsQuery) {
    return this.http.get<ApiResponse<SalonListItem[]>>(this.url, { params: toParams(query) });
  }

  byId(id: number) {
    return this.http.get<ApiResponse<SalonDetails>>(`${this.url}/${id}`);
  }

  create(salon: SalonCreate) {
    return this.http.post<ApiResponse<{ id: number }>>(this.url, salon, inForm());
  }

  update(id: number, salon: SalonUpdate) {
    return this.http.put<ApiResponse<null>>(`${this.url}/${id}`, salon, inForm());
  }

  setStatus(id: number, status: SalonStatus) {
    return this.http.patch<ApiResponse<null>>(`${this.url}/${id}/status`, { status });
  }
}
