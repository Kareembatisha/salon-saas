import { HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, delay, of, throwError } from 'rxjs';
import { ApiResponse } from '@shared/model/api-response.model';
import { ALL_PERMISSIONS, PERMISSIONS as P, Permission } from '../../../shared/auth/permissions';
import {
  AuthAccess,
  AuthBranch,
  ChangePasswordRequest,
  LoginData,
  LoginRequest,
  RefreshTokenData,
  ResetPasswordRequest,
  VerifyCodeData,
} from '@shared/modules/auth/model/auth.model';
import { AuthRepository } from '@shared/modules/auth/repository/auth.repository';

export const MOCK_DELAY_MS = 450;
export const MOCK_CODE = '123456';

const BRANCHES: AuthBranch[] = [
  { id: 1, nameAr: 'فرع المعادي', nameEn: 'Maadi branch' },
  { id: 2, nameAr: 'فرع مدينة نصر', nameEn: 'Nasr City branch' },
  { id: 3, nameAr: 'فرع الشيخ زايد', nameEn: 'Sheikh Zayed branch' },
];

const MANAGER: Permission[] = [
  P.Overview.View,
  P.Booking.View,
  P.Booking.Create,
  P.Booking.Manage,
  P.Customer.View,
  P.Review.View,
  P.Branch.View,
  P.Barber.View,
  P.Chair.View,
  P.Chair.Create,
  P.Chair.Edit,
  P.Service.View,
  P.User.View,
  P.User.Create,
];

const SALON = { id: 1, nameAr: 'صالون تجريبي', nameEn: 'Demo Salon', logoUrl: null };

/**
 * An email starting with "manager" signs in as the manager of one branch, one starting with
 * "platform" is the platform's account (turned away here), and any other is the owner.
 */
function accessFor(email: string): AuthAccess {
  const name = email.toLowerCase();
  if (name.startsWith('platform')) return { role: 'PlatformOwner', salon: null, permissions: [], allBranches: false, branches: [] };
  return name.startsWith('manager')
    ? { role: 'مدير فرع', salon: SALON, permissions: MANAGER, allBranches: false, branches: BRANCHES.slice(0, 1) }
    : { role: 'صاحب الصالون', salon: SALON, permissions: ALL_PERMISSIONS, allBranches: true, branches: BRANCHES };
}

const reply = <T>(data: T): Observable<ApiResponse<T>> =>
  of({ status: true, statusCode: 200, message: '', data, meta: null, errors: null }).pipe(delay(MOCK_DELAY_MS));

const refuse = (field: string, message: string) =>
  throwError(
    () => new HttpErrorResponse({ status: 400, error: { message, errors: { [field]: message } } }),
  );

/** Behaves like the auth endpoints, without a backend. The mock refresh token carries the email. */
@Injectable({ providedIn: 'root' })
export class AuthMockRepository implements AuthRepository {
  login({ email, password }: LoginRequest): Observable<ApiResponse<LoginData>> {
    if (password.length < 6) return refuse('password', 'AUTH.PASSWORD_MIN');
    const owner = accessFor(email).allBranches;
    return reply<LoginData>({
      user: { id: owner ? 1 : 2, fullName: owner ? 'أحمد سامي' : 'منى علي', email, imageUrl: null },
      tokens: { accessToken: 'mock-access', refreshToken: `mock-refresh:${email}` },
      ...accessFor(email),
    });
  }

  refreshToken(refreshToken: string): Observable<ApiResponse<RefreshTokenData>> {
    const email = refreshToken.slice(refreshToken.indexOf(':') + 1);
    return reply<RefreshTokenData>({ accessToken: 'mock-access', refreshToken: null, ...accessFor(email) });
  }

  logout(_refreshToken: string) {
    return reply(null);
  }

  changePassword(_payload: ChangePasswordRequest) {
    return reply(null);
  }

  forgotPassword(email: string) {
    return reply({ email });
  }

  verifyPasswordCode(email: string, code: string): Observable<ApiResponse<VerifyCodeData>> {
    return code === MOCK_CODE ? reply({ email, token: 'mock-reset' }) : refuse('code', 'AUTH.OTP_INVALID');
  }

  resetPassword(_payload: ResetPasswordRequest) {
    return reply(null);
  }
}
