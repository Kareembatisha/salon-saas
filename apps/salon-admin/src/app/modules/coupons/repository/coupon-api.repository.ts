import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_CONFIG } from '@shared/core/http/api-config';
import { ApiResponse } from '@shared/model/api-response.model';
import { toParams } from '@shared/utils/query';
import { CouponDetails, CouponListItem, CouponPayload, CouponsQuery } from '../model/coupon.model';
import { CouponRepository } from './coupon.repository';

@Injectable({ providedIn: 'root' })
export class CouponApiRepository implements CouponRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_CONFIG).apiUrl}/coupons`;

  list(query: CouponsQuery) {
    return this.http.get<ApiResponse<CouponListItem[]>>(this.url, { params: toParams(query) });
  }

  byId(id: number) {
    return this.http.get<ApiResponse<CouponDetails>>(`${this.url}/${id}`);
  }

  create(payload: CouponPayload) {
    return this.http.post<ApiResponse<number>>(this.url, payload);
  }

  update(id: number, payload: CouponPayload) {
    return this.http.put<ApiResponse<null>>(`${this.url}/${id}`, payload);
  }

  toggleStatus(id: number) {
    return this.http.patch<ApiResponse<null>>(`${this.url}/${id}/toggle-status`, null);
  }

  delete(ids: number[]) {
    return this.http.delete<ApiResponse<null>>(this.url, { body: { ids } });
  }
}
