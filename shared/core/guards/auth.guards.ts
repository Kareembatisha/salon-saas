import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { safeReturnUrl } from '@shared/utils/return-url';
import { AuthGateway } from '../auth/auth-gateway';

/** Signed-in pages. Remembers where the visitor was going. */
export const authGuard: CanActivateFn = (_route, state) =>
  inject(AuthGateway).isAuthenticated() ||
  inject(Router).createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });

/** The sign-in page: someone already signed in goes on to the app. */
export const guestGuard: CanActivateFn = (route) =>
  !inject(AuthGateway).isAuthenticated() ||
  inject(Router).parseUrl(safeReturnUrl(route.queryParamMap.get('returnUrl')));

/**
 * Reads `data.permissions` (any one is enough). Hiding pages is for the user's
 * convenience; the API stays the real boundary.
 */
export const permissionGuard: CanActivateFn = (route) => {
  const required: readonly string[] = route.data['permissions'] ?? [];
  return !required.length || inject(AuthGateway).hasAnyPermission(required) || inject(Router).parseUrl('/no-access');
};
