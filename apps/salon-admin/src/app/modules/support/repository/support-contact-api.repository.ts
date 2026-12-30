import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_CONFIG } from '@shared/core/http/api-config';
import { ApiResponse } from '@shared/model/api-response.model';
import { SupportInfo } from '../model/support.model';
import { SupportContactRepository } from './support-contact.repository';

@Injectable({ providedIn: 'root' })
export class SupportContactApiRepository implements SupportContactRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_CONFIG).apiUrl}/support/info`;

  info() {
    return this.http.get<ApiResponse<SupportInfo>>(this.url);
  }

  updateInfo(payload: SupportInfo) {
    return this.http.put<ApiResponse<null>>(this.url, payload);
  }
}
