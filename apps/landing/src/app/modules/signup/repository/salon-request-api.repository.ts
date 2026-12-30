import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_CONFIG } from '@shared/core/http/api-config';
import { ApiResponse } from '@shared/model/api-response.model';
import { SalonRequest } from '../model/salon-request.model';
import { ISalonRequestRepository } from './salon-request.repository';

@Injectable()
export class SalonRequestApiRepository implements ISalonRequestRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_CONFIG).apiUrl}/public/salon-requests`;

  send(request: SalonRequest) {
    return this.http.post<ApiResponse<null>>(this.url, request);
  }
}
