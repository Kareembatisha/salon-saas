import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { firstValueFrom, of, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { ApiResponse } from '@shared/model/api-response.model';
import { AuthAccess } from '../model/auth.model';
import { AUTH_REPOSITORY } from '../repository/auth.repository';
import { AuthService } from './auth.service';
import { SESSION_ADAPTER, SessionAdapter } from './session-adapter';

const ok = <T>(data: T) => of<ApiResponse<T>>({ status: true, statusCode: 200, message: '', data, meta: null, errors: null });

const access = (role: string): AuthAccess => ({ role, salon: null, permissions: ['Thing.View'], allBranches: true, branches: [] });

/** What is left in storage: a cleared key stays behind, empty. */
const kept = () => Object.keys(localStorage).filter((key) => localStorage.getItem(key));

describe('AuthService', () => {
  beforeEach(() => localStorage.clear());

  /** A dashboard that lets in `Admin` only. */
  function setup(role = 'Admin') {
    const adapter = {
      storagePrefix: 'test',
      accepts: (given: AuthAccess) => given.role === 'Admin',
      apply: vi.fn(),
      forget: vi.fn(),
    } satisfies SessionAdapter;
    const repository = {
      login: vi.fn(() =>
        ok({
          user: { id: 1, fullName: 'A', email: 'a@b.example', imageUrl: null },
          tokens: { accessToken: 'first', refreshToken: 'keep' },
          ...access(role),
        }),
      ),
      refreshToken: vi.fn(() => ok({ accessToken: 'second', refreshToken: null, ...access(role) })),
      logout: vi.fn(() => ok(null)),
    };
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'login', children: [] }]),
        { provide: AUTH_REPOSITORY, useValue: repository },
        { provide: SESSION_ADAPTER, useValue: adapter },
      ],
    });
    return { auth: TestBed.inject(AuthService), adapter, repository };
  }
  async function signIn(auth: AuthService) {
    // Let the service's start-up check run first, as it would before anyone types.
    await Promise.resolve();
    return firstValueFrom(auth.login({ email: 'a@b.example', password: 'secret123' }));
  }

  it('signs in and keeps the session across a reload', async () => {
    const { auth } = setup();
    expect(await signIn(auth)).toBeNull();
    expect(auth.accessToken()).toBe('first');
    const reloaded = setup();
    expect(reloaded.auth.isAuthenticated()).toBe(true);
    expect(reloaded.adapter.apply).toHaveBeenCalled();
  });

  it('keeps nothing for an account that belongs to another dashboard', async () => {
    const { auth, adapter } = setup('Owner');
    expect(await signIn(auth)).toBe('AUTH.NOT_ALLOWED');
    expect(auth.isAuthenticated()).toBe(false);
    expect(kept()).toEqual([]);
    expect(adapter.apply).not.toHaveBeenCalled();
  });

  it('signs out when a refresh says the account no longer belongs here', async () => {
    const { auth, repository } = setup();
    await signIn(auth);
    repository.refreshToken.mockReturnValue(ok({ accessToken: 'second', refreshToken: null, ...access('Owner') }));
    expect(await firstValueFrom(auth.refreshToken())).toBe(false);
    expect(auth.isAuthenticated()).toBe(false);
    expect(kept()).toEqual([]);
  });

  it('does not restore a stored session this dashboard would not accept', async () => {
    localStorage.setItem('test-access-token', 'x');
    localStorage.setItem('test-session', JSON.stringify({ user: {}, ...access('Owner') }));
    const { auth } = setup();
    expect(auth.isAuthenticated()).toBe(false);
    expect(kept()).toEqual([]);
  });

  it('keeps the old refresh token when the server sends none', async () => {
    const { auth } = setup();
    await signIn(auth);
    expect(await firstValueFrom(auth.refreshToken())).toBe(true);
    expect(auth.accessToken()).toBe('second');
    expect(localStorage.getItem('test-refresh-token')).toBe('keep');
  });

  it('does not spend a refresh token another tab already used', async () => {
    const { auth, repository } = setup();
    await signIn(auth);
    Object.defineProperty(navigator, 'locks', {
      configurable: true,
      value: {
        request: (_name: string, task: () => Promise<unknown>) => {
          localStorage.setItem('test-refresh-token', 'newer');
          return task();
        },
      },
    });
    expect(await firstValueFrom(auth.refreshToken())).toBe(true);
    expect(repository.refreshToken).not.toHaveBeenCalled();
    Reflect.deleteProperty(navigator, 'locks');
  });

  it('keeps the session when the refresh fails for a moment', async () => {
    const { auth, repository } = setup();
    await signIn(auth);
    repository.refreshToken.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 0 })));
    await expect(firstValueFrom(auth.refreshToken())).rejects.toBeTruthy();
    expect(auth.isAuthenticated()).toBe(true);
  });

  it('forgets everything on logout, even when the server cannot be told', async () => {
    const { auth, repository, adapter } = setup();
    await signIn(auth);
    repository.logout.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 0 })));
    await firstValueFrom(auth.logout());
    expect(auth.isAuthenticated()).toBe(false);
    expect(kept()).toEqual([]);
    expect(adapter.forget).toHaveBeenCalled();
  });
});
