import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '@shared/model/api-response.model';
import { Profile, ProfilePayload } from '../model/profile.model';

export interface ProfileRepository {
  get(): Observable<ApiResponse<Profile>>;
  update(payload: ProfilePayload): Observable<ApiResponse<null>>;
}

export const PROFILE_REPOSITORY = new InjectionToken<ProfileRepository>('PROFILE_REPOSITORY');
