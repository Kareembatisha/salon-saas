import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '@shared/model/api-response.model';
import { Invoice, InvoiceDetails, InvoicesQuery } from '../model/invoice.model';

export interface InvoiceRepository {
  /** `meta.additionalData` holds `paidCount`, `pendingCount` and `failedCount`. */
  list(query: InvoicesQuery): Observable<ApiResponse<Invoice[]>>;
  byId(id: number): Observable<ApiResponse<InvoiceDetails>>;
}

export const INVOICE_REPOSITORY = new InjectionToken<InvoiceRepository>('INVOICE_REPOSITORY');
