import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '@shared/model/api-response.model';
import { Chair, ChairsQuery, CreateChairPayload } from '../model/chair.model';

export interface ChairRepository {
  /** `meta.additionalData` holds `active` and `inactive` for the branch, ignoring status and search. */
  list(query: ChairsQuery): Observable<ApiResponse<Chair[]>>;
  create(payload: CreateChairPayload): Observable<ApiResponse<number>>;
  /** A chair cannot move to another branch. */
  rename(id: number, name: string): Observable<ApiResponse<null>>;
  toggleStatus(id: number): Observable<ApiResponse<null>>;
  delete(ids: number[]): Observable<ApiResponse<null>>;
}

export const CHAIR_REPOSITORY = new InjectionToken<ChairRepository>('CHAIR_REPOSITORY');
