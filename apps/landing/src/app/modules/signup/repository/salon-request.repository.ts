import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '@shared/model/api-response.model';
import { SalonRequest } from '../model/salon-request.model';

export interface ISalonRequestRepository {
  send(request: SalonRequest): Observable<ApiResponse<null>>;
}

export const SALON_REQUEST_REPOSITORY = new InjectionToken<ISalonRequestRepository>('SALON_REQUEST_REPOSITORY');
