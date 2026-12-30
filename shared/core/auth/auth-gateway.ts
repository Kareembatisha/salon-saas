import { Observable } from 'rxjs';

/**
 * What the shared interceptors and guards need to know about the signed-in user.
 * Each dashboard provides its own auth service under this class.
 */
export abstract class AuthGateway {
  abstract isAuthenticated(): boolean;
  abstract accessToken(): string | null;
  /** One shared call however many requests ask at once; false when the session is over, an error when that cannot be told. */
  abstract refreshToken(): Observable<boolean>;
  abstract clearSession(): void;
  abstract hasAnyPermission(permissions: readonly string[]): boolean;
}
