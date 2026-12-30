import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_CONFIG } from '@shared/core/http/api-config';
import { ApiResponse } from '@shared/model/api-response.model';
import { toParams } from '@shared/utils/query';
import { RoleDetails, RoleListItem, RolesQuery } from '../model/role.model';
import { RoleRepository } from './role.repository';

@Injectable({ providedIn: 'root' })
export class RoleApiRepository implements RoleRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_CONFIG).apiUrl}/roles`;

  list(query: RolesQuery) {
    return this.http.get<ApiResponse<RoleListItem[]>>(this.url, { params: toParams(query) });
  }

  byId(id: number) {
    return this.http.get<ApiResponse<RoleDetails>>(`${this.url}/${id}`);
  }

  create(name: string) {
    return this.http.post<ApiResponse<null>>(this.url, { name });
  }

  rename(id: number, name: string) {
    return this.http.put<ApiResponse<null>>(`${this.url}/${id}`, { name });
  }

  setPermissions(id: number, permissions: string[]) {
    return this.http.put<ApiResponse<null>>(`${this.url}/${id}/permissions`, { permissions });
  }

  delete(ids: number[]) {
    return this.http.delete<ApiResponse<null>>(this.url, { body: { ids } });
  }
}
