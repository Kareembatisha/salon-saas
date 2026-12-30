import { HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthGateway } from '../auth/auth-gateway';
import { API_CONFIG } from '../http/api-config';

const PUBLIC_PATHS = ['/auth/login', '/auth/password/forgot', '/auth/password/verify', '/auth/password/reset', '/auth/refresh-token'];

/** Only our own API gets the token: never the translation files or a third party. */
export function needsToken(req: HttpRequest<unknown>, apiUrl: string): boolean {
  return req.url.startsWith(`${apiUrl}/`) && !PUBLIC_PATHS.some((path) => req.url === `${apiUrl}${path}`);
}

export const tokenInterceptor: HttpInterceptorFn = (req, next) => {
  if (!needsToken(req, inject(API_CONFIG).apiUrl)) return next(req);
  const token = inject(AuthGateway).accessToken();
  return next(token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req);
};
