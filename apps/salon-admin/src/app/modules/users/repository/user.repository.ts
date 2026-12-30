import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '@shared/model/api-response.model';
import { CreateUserPayload, UpdateUserPayload, UserDetails, UserListItem, UsersQuery } from '../model/user.model';

export interface UserRepository {
  list(query: UsersQuery): Observable<ApiResponse<UserListItem[]>>;
  byId(id: number): Observable<ApiResponse<UserDetails>>;
  create(payload: CreateUserPayload): Observable<ApiResponse<null>>;
  update(id: number, payload: UpdateUserPayload): Observable<ApiResponse<null>>;
  toggleStatus(id: number): Observable<ApiResponse<null>>;
  delete(ids: number[]): Observable<ApiResponse<null>>;
}

export const USER_REPOSITORY = new InjectionToken<UserRepository>('USER_REPOSITORY');
