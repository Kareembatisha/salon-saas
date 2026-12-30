import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_CONFIG } from '@shared/core/http/api-config';
import { ApiResponse } from '@shared/model/api-response.model';
import { toParams } from '@shared/utils/query';
import { SalonDetails, SalonListItem, SalonsQuery } from '../model/salon.model';
import { SalonRepository } from './salon.repository';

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

  approve(id: number) {
    return this.patch(id, 'approve');
  }

  reject(id: number, reason: string) {
    return this.patch(id, 'reject', { reason });
  }

  suspend(id: number) {
    return this.patch(id, 'suspend');
  }

  reactivate(id: number) {
    return this.patch(id, 'reactivate');
  }

  grantFreeMonths(id: number, months: number) {
    return this.patch(id, 'free-months', { months });
  }

  private patch(id: number, action: string, body: object | null = null) {
    return this.http.patch<ApiResponse<null>>(`${this.url}/${id}/${action}`, body);
  }
}
