import { HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { throwError, timer, mergeMap } from 'rxjs';
import { MOCK_DELAY_MS, reply } from '@shared/mock/mock-responses';
import {
  AuthAccess,
  ChangePasswordRequest,
  LoginData,
  LoginRequest,
  RefreshTokenData,
  ResetPasswordRequest,
  VerifyCodeData,
} from '@shared/modules/auth/model/auth.model';
import { AuthRepository } from '@shared/modules/auth/repository/auth.repository';

export const MOCK_CODE = '123456';
export const PLATFORM_OWNER = 'PlatformOwner';

/** What the platform owner is given. `PlatformOverview.View` guards the home page. */
const PERMISSIONS = [
  'PlatformOverview.View',
  'SupportMessage.View',
  'SupportMessage.Edit',
  'SupportMessage.Delete',
  'Salon.View',
  'Salon.Create',
  'Salon.Edit',
  'SalonRequest.View',
  'SalonRequest.Edit',
  'SalonRequest.Delete',
  'Policy.View',
  'Policy.Edit',
];

/** An email starting with "salon" is a salon's account, which this dashboard turns away. */
function accessFor(email: string): AuthAccess {
  const staff = email.toLowerCase().startsWith('salon');
  return {
    role: staff ? 'SalonOwner' : PLATFORM_OWNER,
    salon: staff ? { id: 3, nameAr: 'صالون الأناقة', nameEn: 'Elegance Salon', logoUrl: null } : null,
    permissions: staff ? [] : PERMISSIONS,
    allBranches: false,
    branches: [],
  };
}

const refuse = (field: string, message: string) =>
  timer(MOCK_DELAY_MS).pipe(
    mergeMap(() => throwError(() => new HttpErrorResponse({ status: 400, error: { message, errors: { [field]: message } } }))),
  );

/** Behaves like the auth endpoints, without a backend. The mock refresh token carries the email. */
@Injectable({ providedIn: 'root' })
export class AuthMockRepository implements AuthRepository {
  login({ email, password }: LoginRequest) {
    if (password.length < 6) return refuse('password', 'AUTH.PASSWORD_MIN');
    return reply<LoginData>({
      user: { id: 1, fullName: 'فريق المنصة', email, imageUrl: null },
      tokens: { accessToken: 'mock-access', refreshToken: `mock-refresh:${email}` },
      ...accessFor(email),
    });
  }

  refreshToken(refreshToken: string) {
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

  verifyPasswordCode(email: string, code: string) {
    return code === MOCK_CODE ? reply<VerifyCodeData>({ email, token: 'mock-reset' }) : refuse('code', 'AUTH.OTP_INVALID');
  }

  resetPassword(_payload: ResetPasswordRequest) {
    return reply(null);
  }
}
