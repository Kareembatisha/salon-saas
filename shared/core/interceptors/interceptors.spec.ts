import { HttpClient, HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AuthGateway } from '../auth/auth-gateway';
import { FeedbackService } from '../feedback/feedback.service';
import { provideApiConfig } from '../http/api-config';
import { ErrorNotifier, fieldError } from './error-notifier';
import { errorInterceptor } from './error.interceptor';
import { langInterceptor } from './lang.interceptor';
import { tokenInterceptor } from './token.interceptor';

describe('interceptors', () => {
  let token: string;
  let renews: boolean;
  const auth = {
    accessToken: () => token,
    refreshToken: vi.fn(() => {
      if (renews) token = 'new';
      return of(renews);
    }),
    clearSession: vi.fn(),
  };
  const notifier = { warn: vi.fn(), report: vi.fn() };
  const router = { navigateByUrl: vi.fn() };

  beforeEach(() => {
    token = 'old';
    renews = true;
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([tokenInterceptor, langInterceptor, errorInterceptor])),
        provideHttpClientTesting(),
        provideApiConfig({ apiUrl: '/api' }),
        { provide: AuthGateway, useValue: auth },
        { provide: ErrorNotifier, useValue: notifier },
        { provide: Router, useValue: router },
      ],
    });
  });

  function send(url: string) {
    const failed = vi.fn();
    TestBed.inject(HttpClient).get(url).subscribe({ error: failed });
    return { backend: TestBed.inject(HttpTestingController), failed };
  }
  const unauthorized = { status: 401, statusText: 'Unauthorized' };

  it('sends the token and language to our API only', () => {
    const ours = send('/api/chairs').backend.expectOne('/api/chairs').request;
    expect(ours.headers.get('Authorization')).toBe('Bearer old');
    expect(ours.headers.get('lang')).toBe('ar');
    const other = send('i18n/ar.json').backend.expectOne('i18n/ar.json').request;
    expect(other.headers.has('Authorization')).toBe(false);
  });

  it('refreshes once on 401 and repeats the request with the new token', () => {
    const { backend, failed } = send('/api/chairs');
    backend.expectOne('/api/chairs').flush(null, unauthorized);
    const retry = backend.expectOne('/api/chairs');
    expect(retry.request.headers.get('Authorization')).toBe('Bearer new');
    retry.flush({});
    expect(failed).not.toHaveBeenCalled();
  });

  it('reports a failure of the repeated request', () => {
    const { backend } = send('/api/chairs');
    backend.expectOne('/api/chairs').flush(null, unauthorized);
    backend.expectOne('/api/chairs').flush(null, { status: 500, statusText: 'Error' });
    expect(notifier.report).toHaveBeenCalledOnce();
  });

  it('signs out when the refresh is refused', () => {
    renews = false;
    const { backend } = send('/api/chairs');
    backend.expectOne('/api/chairs').flush(null, unauthorized);
    expect(auth.clearSession).toHaveBeenCalled();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/login');
  });

  it('keeps the session when the refresh cannot reach the server', () => {
    auth.refreshToken.mockReturnValueOnce(throwError(() => new HttpErrorResponse({ status: 0 })));
    const { backend, failed } = send('/api/chairs');
    backend.expectOne('/api/chairs').flush(null, unauthorized);
    expect(auth.clearSession).not.toHaveBeenCalled();
    expect(router.navigateByUrl).not.toHaveBeenCalled();
    expect(failed).toHaveBeenCalledOnce();
  });

  it('does not refresh for a wrong password', () => {
    send('/api/auth/login').backend.expectOne('/api/auth/login').flush(null, unauthorized);
    expect(auth.refreshToken).not.toHaveBeenCalled();
    expect(notifier.report).toHaveBeenCalledOnce();
  });
});

describe('field errors', () => {
  it('leaves an inline field to its form and reports the rest', () => {
    const feedback = { warning: vi.fn() };
    TestBed.configureTestingModule({
      providers: [
        { provide: FeedbackService, useValue: feedback },
        { provide: TranslateService, useValue: { instant: (key: string) => key } },
      ],
    });
    const error = new HttpErrorResponse({ status: 400, error: { errors: { Email: 'taken', phoneNumber: 'bad' } } });
    TestBed.inject(ErrorNotifier).report(error, ['email']);
    expect(feedback.warning).toHaveBeenCalledOnce();
    expect(fieldError(error, 'email')).toBe('taken');
  });
});
