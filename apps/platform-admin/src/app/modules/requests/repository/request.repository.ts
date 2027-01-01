import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '@shared/model/api-response.model';
import { JoinRequest, RequestStatus, RequestsQuery } from '../model/request.model';

export interface RequestRepository {
  /** `meta.additionalData` holds a count per status. */
  list(query: RequestsQuery): Observable<ApiResponse<JoinRequest[]>>;
  setStatus(id: number, status: RequestStatus): Observable<ApiResponse<null>>;
  /** All or nothing, and permanent. */
  remove(ids: number[]): Observable<ApiResponse<null>>;
}

export const REQUEST_REPOSITORY = new InjectionToken<RequestRepository>('REQUEST_REPOSITORY');
