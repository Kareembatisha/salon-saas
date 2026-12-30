import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '@shared/model/api-response.model';
import { Policies, SettingsData, SettingsPayload } from '../model/settings.model';

export interface SettingsRepository {
  get(): Observable<ApiResponse<SettingsData>>;
  update(payload: SettingsPayload): Observable<ApiResponse<null>>;
  policies(): Observable<ApiResponse<Policies>>;
  updatePolicies(payload: Policies): Observable<ApiResponse<null>>;
}

export const SETTINGS_REPOSITORY = new InjectionToken<SettingsRepository>('SETTINGS_REPOSITORY');
