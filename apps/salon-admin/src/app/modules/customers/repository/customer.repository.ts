import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '@shared/model/api-response.model';
import { CustomerDetails, CustomerListItem, CustomersQuery } from '../model/customer.model';

export interface CustomerRepository {
  list(query: CustomersQuery): Observable<ApiResponse<CustomerListItem[]>>;
  byId(id: number): Observable<ApiResponse<CustomerDetails>>;
}

export const CUSTOMER_REPOSITORY = new InjectionToken<CustomerRepository>('CUSTOMER_REPOSITORY');
