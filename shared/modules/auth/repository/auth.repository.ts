import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '@shared/model/api-response.model';
import {
  ChangePasswordRequest,
  LoginData,
  LoginRequest,
  RefreshTokenData,
  ResetPasswordRequest,
  VerifyCodeData,
} from '../model/auth.model';

/** Data access only: no state, no messages. */
export interface AuthRepository {
  login(payload: LoginRequest): Observable<ApiResponse<LoginData>>;
  logout(refreshToken: string): Observable<ApiResponse<null>>;
  refreshToken(refreshToken: string): Observable<ApiResponse<RefreshTokenData>>;
  changePassword(payload: ChangePasswordRequest): Observable<ApiResponse<null>>;
  forgotPassword(email: string): Observable<ApiResponse<{ email: string }>>;
  verifyPasswordCode(email: string, code: string): Observable<ApiResponse<VerifyCodeData>>;
  resetPassword(payload: ResetPasswordRequest): Observable<ApiResponse<null>>;
}

export const AUTH_REPOSITORY = new InjectionToken<AuthRepository>('AUTH_REPOSITORY');
