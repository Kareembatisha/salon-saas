import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_CONFIG } from '@shared/core/http/api-config';
import { ApiResponse } from '@shared/model/api-response.model';
import { toParams } from '@shared/utils/query';
import { FailedRefund, RefundsQuery } from '../model/card-refund.model';
import { CardRefundRepository } from './card-refund.repository';

@Injectable({ providedIn: 'root' })
export class CardRefundApiRepository implements CardRefundRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_CONFIG).apiUrl}/bookings`;

  list(query: RefundsQuery) {
    return this.http.get<ApiResponse<FailedRefund[]>>(`${this.url}/card-refunds/failed`, { params: toParams(query) });
  }

  retry(paymentId: number) {
    return this.http.patch<ApiResponse<null>>(`${this.url}/card-payments/${paymentId}/retry-refund`, null);
  }

  markRefunded(paymentId: number) {
    return this.http.patch<ApiResponse<null>>(`${this.url}/card-payments/${paymentId}/mark-refunded`, null);
  }
}
