import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '@shared/model/api-response.model';
import { CouponDetails, CouponListItem, CouponPayload, CouponsQuery } from '../model/coupon.model';

export interface CouponRepository {
  list(query: CouponsQuery): Observable<ApiResponse<CouponListItem[]>>;
  byId(id: number): Observable<ApiResponse<CouponDetails>>;
  create(payload: CouponPayload): Observable<ApiResponse<number>>;
  update(id: number, payload: CouponPayload): Observable<ApiResponse<null>>;
  toggleStatus(id: number): Observable<ApiResponse<null>>;
  delete(ids: number[]): Observable<ApiResponse<null>>;
}

export const COUPON_REPOSITORY = new InjectionToken<CouponRepository>('COUPON_REPOSITORY');
