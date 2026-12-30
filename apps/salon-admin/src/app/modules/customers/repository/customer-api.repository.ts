import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { SILENT_ERRORS } from '@shared/core/interceptors/error.interceptor';
import { API_CONFIG } from '@shared/core/http/api-config';
import { ApiResponse } from '@shared/model/api-response.model';
import { toParams } from '@shared/utils/query';
import { CustomerDetails, CustomerListItem, CustomersQuery, PointsEntry } from '../model/customer.model';
import { CustomerRepository } from './customer.repository';

/** The customer page says what went wrong itself, so no toast is added. */
const silent = () => new HttpContext().set(SILENT_ERRORS, true);

@Injectable({ providedIn: 'root' })
export class CustomerApiRepository implements CustomerRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_CONFIG).apiUrl}/customers`;

  list(query: CustomersQuery) {
    return this.http.get<ApiResponse<CustomerListItem[]>>(this.url, { params: toParams(query) });
  }

  byId(id: number) {
    return this.http.get<ApiResponse<CustomerDetails>>(`${this.url}/${id}`, { context: silent() });
  }

  points(id: number, pageNumber: number) {
    return this.http.get<ApiResponse<PointsEntry[]>>(`${this.url}/${id}/points`, { params: toParams({ pageNumber, pageSize: 20 }), context: silent() });
  }
}
