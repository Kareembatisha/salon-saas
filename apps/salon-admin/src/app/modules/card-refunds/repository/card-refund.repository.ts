import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '@shared/model/api-response.model';
import { FailedRefund, RefundsQuery } from '../model/card-refund.model';

export interface CardRefundRepository {
  /** `meta.additionalData` holds `count` and `amount`. */
  list(query: RefundsQuery): Observable<ApiResponse<FailedRefund[]>>;
  retry(paymentId: number): Observable<ApiResponse<null>>;
  markRefunded(paymentId: number): Observable<ApiResponse<null>>;
}

export const CARD_REFUND_REPOSITORY = new InjectionToken<CardRefundRepository>('CARD_REFUND_REPOSITORY');
