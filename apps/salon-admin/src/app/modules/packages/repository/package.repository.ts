import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '@shared/model/api-response.model';
import { CreatePackagePayload, PackageListItem, PackagePayload, PackagesQuery } from '../model/package.model';

export interface PackageRepository {
  /** `meta.additionalData` holds `total` and `active`. */
  list(query: PackagesQuery): Observable<ApiResponse<PackageListItem[]>>;
  create(payload: CreatePackagePayload): Observable<ApiResponse<number>>;
  update(id: number, payload: PackagePayload): Observable<ApiResponse<null>>;
  toggleStatus(id: number): Observable<ApiResponse<null>>;
  delete(ids: number[]): Observable<ApiResponse<null>>;
}

export const PACKAGE_REPOSITORY = new InjectionToken<PackageRepository>('PACKAGE_REPOSITORY');
