import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '@shared/model/api-response.model';
import { SupportInfo } from '../model/support.model';

export interface SupportContactRepository {
  info(): Observable<ApiResponse<SupportInfo>>;
  updateInfo(payload: SupportInfo): Observable<ApiResponse<null>>;
}

export const SUPPORT_CONTACT_REPOSITORY = new InjectionToken<SupportContactRepository>('SUPPORT_CONTACT_REPOSITORY');
