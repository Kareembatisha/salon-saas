import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_CONFIG } from '@shared/core/http/api-config';
import { ApiResponse } from '@shared/model/api-response.model';
import { toParams } from '@shared/utils/query';
import { BranchDetails, BranchListItem, BranchPayload, BranchesQuery } from '../model/branch.model';
import { BranchRepository } from './branch.repository';

@Injectable({ providedIn: 'root' })
export class BranchApiRepository implements BranchRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_CONFIG).apiUrl}/branches`;

  list(query: BranchesQuery) {
    return this.http.get<ApiResponse<BranchListItem[]>>(this.url, { params: toParams(query) });
  }

  byId(id: number) {
    return this.http.get<ApiResponse<BranchDetails>>(`${this.url}/${id}`);
  }

  create(payload: BranchPayload) {
    return this.http.post<ApiResponse<number>>(this.url, payload);
  }

  update(id: number, payload: BranchPayload) {
    return this.http.put<ApiResponse<null>>(`${this.url}/${id}`, payload);
  }

  toggleStatus(id: number) {
    return this.http.patch<ApiResponse<null>>(`${this.url}/${id}/toggle-status`, null);
  }

  delete(ids: number[]) {
    return this.http.delete<ApiResponse<null>>(this.url, { body: { ids } });
  }
}
