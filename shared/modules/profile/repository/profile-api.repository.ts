import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_CONFIG } from '@shared/core/http/api-config';
import { ApiResponse } from '@shared/model/api-response.model';
import { Profile, ProfilePayload } from '../model/profile.model';
import { ProfileRepository } from './profile.repository';

@Injectable({ providedIn: 'root' })
export class ProfileApiRepository implements ProfileRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_CONFIG).apiUrl}/auth/profile`;

  get() {
    return this.http.get<ApiResponse<Profile>>(this.url);
  }

  /** Multipart, because of the picture. */
  update(payload: ProfilePayload) {
    const form = new FormData();
    form.set('FullName', payload.fullName);
    form.set('Email', payload.email);
    form.set('CountryCode', payload.countryCode);
    form.set('PhoneNumber', payload.phoneNumber);
    form.set('RemoveImage', String(payload.removeImage));
    if (payload.image) form.set('Image', payload.image);
    return this.http.put<ApiResponse<null>>(this.url, form);
  }
}
