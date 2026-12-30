import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '@shared/model/api-response.model';
import { BranchDetails, BranchListItem, BranchPayload, BranchesQuery } from '../model/branch.model';

export interface BranchRepository {
  list(query: BranchesQuery): Observable<ApiResponse<BranchListItem[]>>;
  byId(id: number): Observable<ApiResponse<BranchDetails>>;
  create(payload: BranchPayload): Observable<ApiResponse<number>>;
  update(id: number, payload: BranchPayload): Observable<ApiResponse<null>>;
  /** Shows or hides the branch in the customer app. */
  toggleStatus(id: number): Observable<ApiResponse<null>>;
  delete(ids: number[]): Observable<ApiResponse<null>>;
}

export const BRANCH_REPOSITORY = new InjectionToken<BranchRepository>('BRANCH_REPOSITORY');
