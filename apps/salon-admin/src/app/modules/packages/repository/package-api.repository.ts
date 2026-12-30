import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_CONFIG } from '@shared/core/http/api-config';
import { ApiResponse } from '@shared/model/api-response.model';
import { toParams } from '@shared/utils/query';
import { CreatePackagePayload, PackageListItem, PackagePayload, PackagesQuery } from '../model/package.model';
import { PackageRepository } from './package.repository';

@Injectable({ providedIn: 'root' })
export class PackageApiRepository implements PackageRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_CONFIG).apiUrl}/packages`;

  list(query: PackagesQuery) {
    return this.http.get<ApiResponse<PackageListItem[]>>(this.url, { params: toParams(query) });
  }

  create(payload: CreatePackagePayload) {
    return this.http.post<ApiResponse<number>>(this.url, payload);
  }

  update(id: number, payload: PackagePayload) {
    return this.http.put<ApiResponse<null>>(`${this.url}/${id}`, payload);
  }

  toggleStatus(id: number) {
    return this.http.patch<ApiResponse<null>>(`${this.url}/${id}/toggle-status`, null);
  }

  delete(ids: number[]) {
    return this.http.delete<ApiResponse<null>>(this.url, { body: { ids } });
  }
}
