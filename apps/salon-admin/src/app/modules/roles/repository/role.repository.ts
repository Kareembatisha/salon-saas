import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '@shared/model/api-response.model';
import { RoleDetails, RoleListItem, RolesQuery } from '../model/role.model';

export interface RoleRepository {
  list(query: RolesQuery): Observable<ApiResponse<RoleListItem[]>>;
  byId(id: number): Observable<ApiResponse<RoleDetails>>;
  create(name: string): Observable<ApiResponse<null>>;
  rename(id: number, name: string): Observable<ApiResponse<null>>;
  /** The full list the role should have; it replaces the old one. */
  setPermissions(id: number, permissions: string[]): Observable<ApiResponse<null>>;
  delete(ids: number[]): Observable<ApiResponse<null>>;
}

export const ROLE_REPOSITORY = new InjectionToken<RoleRepository>('ROLE_REPOSITORY');
