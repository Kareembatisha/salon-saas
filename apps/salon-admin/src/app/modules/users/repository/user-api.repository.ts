import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_CONFIG } from '@shared/core/http/api-config';
import { INLINE_FIELDS } from '@shared/core/interceptors/error.interceptor';
import { ApiResponse } from '@shared/model/api-response.model';
import { toParams } from '@shared/utils/query';
import { CreateUserPayload, UpdateUserPayload, UserDetails, UserListItem, UsersQuery } from '../model/user.model';
import { UserRepository } from './user.repository';

/** The form shows a taken address under the email field. */
const inline = () => ({ context: new HttpContext().set(INLINE_FIELDS, ['email']) });

@Injectable({ providedIn: 'root' })
export class UserApiRepository implements UserRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_CONFIG).apiUrl}/users`;

  list(query: UsersQuery) {
    return this.http.get<ApiResponse<UserListItem[]>>(this.url, { params: toParams(query) });
  }

  byId(id: number) {
    return this.http.get<ApiResponse<UserDetails>>(`${this.url}/${id}`);
  }

  create(payload: CreateUserPayload) {
    return this.http.post<ApiResponse<null>>(this.url, payload, inline());
  }

  update(id: number, payload: UpdateUserPayload) {
    return this.http.put<ApiResponse<null>>(`${this.url}/${id}`, payload, inline());
  }

  toggleStatus(id: number) {
    return this.http.patch<ApiResponse<null>>(`${this.url}/${id}/toggle-status`, null);
  }

  delete(ids: number[]) {
    return this.http.delete<ApiResponse<null>>(this.url, { body: { ids } });
  }
}
