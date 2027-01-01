import { HttpErrorResponse } from '@angular/common/http';
import { DOCUMENT, DestroyRef, Injectable, Injector, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { Observable, catchError, defer, finalize, firstValueFrom, map, of, shareReplay, throwError } from 'rxjs';
import { AuthGateway } from '@shared/core/auth/auth-gateway';
import { backendMessage } from '@shared/core/interceptors/error-notifier';
import { retryAfterSeconds } from '@shared/core/interceptors/retry-after';
import { readPreference, savePreference } from '@shared/utils/preference';
import { AuthUser, ChangePasswordRequest, LoginRequest, ResetPasswordRequest } from '../model/auth.model';
import { AUTH_REPOSITORY } from '../repository/auth.repository';
import { SESSION_ADAPTER, StoredAuth, storageKeys } from './session-adapter';

/** How long a tab stays away before coming back re-reads the role and permissions. */
const SYNC_AFTER_MS = 5 * 60_000;

/** A failure of the connection or the server, which a form shows above itself; otherwise ''. */
export const connectionError = (failure: string): string =>
  ['ERRORS.NETWORK', 'ERRORS.SERVER', 'ERRORS.UNKNOWN'].includes(failure) ? failure : '';

/** The request may well work a moment later: nothing says the session is over. */
const temporary = (error: HttpErrorResponse) => error.status === 0 || error.status === 429 || error.status >= 500;

/**
 * The single owner of who is signed in. It keeps the session across reloads and hands
 * it to the app's session adapter, which feeds what the layout reads.
 */
@Injectable({ providedIn: 'root' })
export class AuthService extends AuthGateway {
  private readonly repository = inject(AUTH_REPOSITORY);
  private readonly adapter = inject(SESSION_ADAPTER);
  private readonly keys = storageKeys(this.adapter.storagePrefix);
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly document = inject(DOCUMENT);
  private syncedAt = 0;

  private readonly current = signal<StoredAuth | null>(null);
  private refreshing: Observable<boolean> | null = null;

  readonly user = computed(() => this.current()?.user ?? null);
  readonly role = computed(() => this.current()?.role ?? null);
  readonly allBranches = computed(() => this.current()?.allBranches ?? false);
  readonly branches = computed(() => this.current()?.branches ?? []);

  constructor() {
    super();
    this.restore();
    this.followOtherTabs();
    this.keepAccessFresh();
  }

  isAuthenticated(): boolean {
    return this.current() !== null;
  }

  accessToken(): string | null {
    return readPreference(this.keys.access) || null;
  }

  hasAnyPermission(permissions: readonly string[]): boolean {
    const granted = this.current()?.permissions ?? [];
    return permissions.some((permission) => granted.includes(permission));
  }

  /** Null when signed in; otherwise what to show on the form (a key or the backend's sentence). */
  login(payload: LoginRequest): Observable<string | null> {
    return this.repository.login(payload).pipe(
      map(({ data }) => {
        if (!data) return 'ERRORS.UNKNOWN';
        const { tokens, ...stored } = data;
        // Someone else's dashboard: nothing is kept, not even the tokens.
        if (!this.adapter.accepts(stored)) return 'AUTH.NOT_ALLOWED';
        savePreference(this.keys.access, tokens.accessToken);
        savePreference(this.keys.refresh, tokens.refreshToken);
        this.apply(stored);
        return null;
      }),
      catchError((error: HttpErrorResponse) => of(this.formError(error))),
    );
  }

  /** Signs out of this device even when the server cannot be told. */
  logout(): Observable<void> {
    const token = readPreference(this.keys.refresh);
    const told: Observable<unknown> = token ? this.repository.logout(token) : of(null);
    return told.pipe(
      catchError(() => of(null)),
      map(() => this.clearSession()),
    );
  }

  /**
   * Also how a changed role, permissions or branch list reaches an open dashboard.
   * One call at a time: the refresh token may be single-use.
   */
  refreshToken(): Observable<boolean> {
    if (this.refreshing) return this.refreshing;
    const token = readPreference(this.keys.refresh);
    if (!token) return of(false);

    this.refreshing = this.oneTabAtATime(token, () => this.renew(token)).pipe(
      // False ends the session, so a lost connection is passed on as the error it is.
      catchError((error: HttpErrorResponse) => (temporary(error) ? throwError(() => error) : of(false))),
      finalize(() => (this.refreshing = null)),
      shareReplay({ bufferSize: 1, refCount: false }),
    );
    return this.refreshing;
  }

  private renew(token: string): Observable<boolean> {
    return this.repository.refreshToken(token).pipe(
      map(({ data }) => {
        const user = this.current()?.user;
        if (!data?.accessToken || !user) return false;
        const { accessToken, refreshToken, ...access } = data;
        // The role changed to one that has no place here.
        if (!this.adapter.accepts(access)) {
          this.clearSession();
          void this.router.navigateByUrl('/login');
          return false;
        }
        savePreference(this.keys.access, accessToken);
        if (refreshToken) savePreference(this.keys.refresh, refreshToken);
        this.apply({ ...access, user });
        return true;
      }),
    );
  }

  /**
   * A refresh token works once, and using an old one signs the user out everywhere. Tabs
   * take turns, and a tab whose token another one already replaced only reads the result.
   */
  private oneTabAtATime(token: string, renew: () => Observable<boolean>): Observable<boolean> {
    const locks = this.document.defaultView?.navigator.locks;
    if (!locks) return renew();
    return defer(
      async (): Promise<boolean> =>
        await locks.request(this.keys.refresh, async () => {
          if (readPreference(this.keys.refresh) === token) return firstValueFrom(renew());
          this.restore();
          return this.isAuthenticated();
        }),
    );
  }

  /** A name or email changed on the profile page shows in the header at once. */
  updateUser(patch: Partial<AuthUser>): void {
    const stored = this.current();
    if (stored) this.apply({ ...stored, user: { ...stored.user, ...patch } });
  }

  changePassword(payload: ChangePasswordRequest): Observable<string | null> {
    return this.outcome(this.repository.changePassword(payload));
  }

  forgotPassword(email: string): Observable<string | null> {
    return this.outcome(this.repository.forgotPassword(email));
  }

  /** The token the reset step needs, or why the code was refused. */
  verifyPasswordCode(email: string, code: string): Observable<{ token: string } | { error: string }> {
    return this.repository.verifyPasswordCode(email, code).pipe(
      map(({ data }) => (data?.token ? { token: data.token } : { error: 'ERRORS.UNKNOWN' })),
      catchError((error: HttpErrorResponse) => of({ error: this.formError(error) })),
    );
  }

  resetPassword(payload: ResetPasswordRequest): Observable<string | null> {
    return this.outcome(this.repository.resetPassword(payload));
  }

  clearSession(): void {
    for (const key of [this.keys.access, this.keys.refresh, this.keys.session]) savePreference(key, '');
    this.forget();
  }

  private apply(stored: StoredAuth): void {
    this.current.set(stored);
    savePreference(this.keys.session, JSON.stringify(stored));
    this.adapter.apply(stored);
  }

  private forget(): void {
    this.current.set(null);
    this.adapter.forget();
  }

  private restore(): void {
    if (!this.accessToken()) return;
    try {
      const stored = JSON.parse(readPreference(this.keys.session) ?? '') as StoredAuth;
      if (!this.adapter.accepts(stored)) return this.clearSession();
      this.apply(stored);
    } catch {
      this.clearSession();
    }
  }

  /**
   * Permissions changed by someone else never fail a request here, so they are read
   * again when the app opens and when the user comes back to the tab.
   */
  private keepAccessFresh(): void {
    const document = inject(DOCUMENT);
    const sync = () => {
      if (!this.current() || Date.now() - this.syncedAt < SYNC_AFTER_MS) return;
      this.syncedAt = Date.now();
      this.refreshToken().subscribe({ error: () => (this.syncedAt = 0) });
    };
    // After construction: the request's interceptors ask for this service.
    queueMicrotask(sync);
    const onVisible = () => document.visibilityState === 'visible' && sync();
    document.addEventListener('visibilitychange', onVisible);
    inject(DestroyRef).onDestroy(() => document.removeEventListener('visibilitychange', onVisible));
  }

  private outcome(request: Observable<unknown>): Observable<string | null> {
    return request.pipe(
      map(() => null),
      catchError((error: HttpErrorResponse) => of(this.formError(error))),
    );
  }

  /** A translation key, or a sentence that is already in the user's language. */
  private formError(error: HttpErrorResponse): string {
    if (error.status === 0) return 'ERRORS.NETWORK';
    if (error.status >= 500) return 'ERRORS.SERVER';
    if (error.status === 429) {
      const seconds = retryAfterSeconds(error.headers.get('Retry-After'));
      return seconds === null ? 'ERRORS.RATE_LIMITED' : this.injector.get(TranslateService).instant('ERRORS.RETRY_AFTER', { seconds });
    }
    const fields = Object.values(error.error?.errors ?? {}).flat();
    return String(fields[0] ?? backendMessage(error) ?? 'ERRORS.UNKNOWN');
  }

  /** Signing in or out in one tab does the same in the others. */
  private followOtherTabs(): void {
    const view = inject(DOCUMENT).defaultView;
    const onStorage = (event: StorageEvent) => {
      if (event.key !== this.keys.access) return;
      if (!event.newValue) {
        this.forget();
        void this.router.navigateByUrl('/login');
      } else if (!this.current()) {
        this.restore();
      }
    };
    view?.addEventListener('storage', onStorage);
    inject(DestroyRef).onDestroy(() => view?.removeEventListener('storage', onStorage));
  }
}
