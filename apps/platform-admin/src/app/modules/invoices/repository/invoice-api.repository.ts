import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_CONFIG } from '@shared/core/http/api-config';
import { ApiResponse } from '@shared/model/api-response.model';
import { toParams } from '@shared/utils/query';
import { Invoice, InvoiceDetails, InvoicesQuery } from '../model/invoice.model';
import { InvoiceRepository } from './invoice.repository';

@Injectable({ providedIn: 'root' })
export class InvoiceApiRepository implements InvoiceRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_CONFIG).apiUrl}/platform/invoices`;

  list(query: InvoicesQuery) {
    return this.http.get<ApiResponse<Invoice[]>>(this.url, { params: toParams(query) });
  }

  byId(id: number) {
    return this.http.get<ApiResponse<InvoiceDetails>>(`${this.url}/${id}`);
  }
}
