import { HttpContextToken, HttpErrorResponse, HttpInterceptorFn, HttpStatusCode } from '@angular/common/http';
import { Injector, inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError, timeout, TimeoutError } from 'rxjs';
import { AuthGateway } from '../auth/auth-gateway';
import { ErrorNotifier } from './error-notifier';

/** A request that shows its own errors (inline on a form) switches the toasts off. */
export const SILENT_ERRORS = new HttpContextToken<boolean>(() => false);

/** Body fields a form shows under its own inputs: only those get no toast. */
export const INLINE_FIELDS = new HttpContextToken<readonly string[]>(() => []);

const TIMEOUT_MS = 100_000;

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  // Resolved only when a request fails: these services use HttpClient themselves.
  const injector = inject(Injector);

  const signOut = () => {
    injector.get(AuthGateway).clearSession();
    injector.get(ErrorNotifier).warn('ERRORS.SESSION_EXPIRED');
    void injector.get(Router).navigateByUrl('/login');
  };

  const fail = (error: HttpErrorResponse) => {
    if (!req.context.get(SILENT_ERRORS)) injector.get(ErrorNotifier).report(error, req.context.get(INLINE_FIELDS));
    return throwError(() => error);
  };

  return next(req).pipe(
    timeout(TIMEOUT_MS),
    catchError((error: HttpErrorResponse | TimeoutError) => {
      if (error instanceof TimeoutError) {
        injector.get(ErrorNotifier).warn('ERRORS.TIMEOUT');
        return throwError(() => new HttpErrorResponse({ status: 0, statusText: 'Timeout', url: req.url }));
      }

      // A wrong password is also a 401; only a request that carried a token has a session to renew.
      if (error.status !== HttpStatusCode.Unauthorized || !req.headers.has('Authorization')) return fail(error);

      const auth = injector.get(AuthGateway);
      return auth.refreshToken().pipe(
        // The refresh could not be tried (offline, server down): the session stays.
        catchError(fail),
        switchMap((renewed) => {
          const token = renewed ? auth.accessToken() : null;
          if (!token) {
            signOut();
            return throwError(() => error);
          }
          // The retried request can fail for its own reasons; those are reported like any other.
          return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })).pipe(catchError(fail));
        }),
      );
    }),
  );
};

