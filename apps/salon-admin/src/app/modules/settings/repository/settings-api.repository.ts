import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_CONFIG } from '@shared/core/http/api-config';
import { ApiResponse } from '@shared/model/api-response.model';
import { Policies, SettingsData, SettingsPayload } from '../model/settings.model';
import { SettingsRepository } from './settings.repository';

@Injectable({ providedIn: 'root' })
export class SettingsApiRepository implements SettingsRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_CONFIG).apiUrl}/settings`;

  get() {
    return this.http.get<ApiResponse<SettingsData>>(this.url);
  }

  update(payload: SettingsPayload) {
    return this.http.put<ApiResponse<null>>(this.url, payload);
  }

  policies() {
    return this.http.get<ApiResponse<Policies>>(`${this.url}/policies`);
  }

  updatePolicies(payload: Policies) {
    return this.http.put<ApiResponse<null>>(`${this.url}/policies`, payload);
  }
}
