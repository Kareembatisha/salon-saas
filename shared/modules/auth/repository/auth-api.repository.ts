import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_CONFIG } from '@shared/core/http/api-config';
import { SILENT_ERRORS } from '@shared/core/interceptors/error.interceptor';
import { ApiResponse } from '@shared/model/api-response.model';
import {
  ChangePasswordRequest,
  LoginData,
  LoginRequest,
  RefreshTokenData,
  ResetPasswordRequest,
  VerifyCodeData,
} from '../model/auth.model';
import { AuthRepository } from './auth.repository';

/** These forms show their own errors, so the toasts stay off. */
const silent = () => ({ context: new HttpContext().set(SILENT_ERRORS, true) });

@Injectable({ providedIn: 'root' })
export class AuthApiRepository implements AuthRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_CONFIG).apiUrl}/auth`;

  login(payload: LoginRequest) {
    return this.http.post<ApiResponse<LoginData>>(`${this.url}/login`, payload, silent());
  }

  logout(refreshToken: string) {
    return this.http.post<ApiResponse<null>>(`${this.url}/logout`, { refreshToken });
  }

  refreshToken(refreshToken: string) {
    // A refused refresh ends the session, and that is the message the user sees.
    const context = new HttpContext().set(SILENT_ERRORS, true);
    return this.http.post<ApiResponse<RefreshTokenData>>(`${this.url}/refresh-token`, { refreshToken }, { context });
  }

  changePassword(payload: ChangePasswordRequest) {
    return this.http.patch<ApiResponse<null>>(`${this.url}/password/change`, payload);
  }

  forgotPassword(email: string) {
    return this.http.post<ApiResponse<{ email: string }>>(`${this.url}/password/forgot`, { email }, silent());
  }

  verifyPasswordCode(email: string, code: string) {
    return this.http.post<ApiResponse<VerifyCodeData>>(`${this.url}/password/verify`, { email, code }, silent());
  }

  resetPassword(payload: ResetPasswordRequest) {
    return this.http.patch<ApiResponse<null>>(`${this.url}/password/reset`, payload, silent());
  }
}
