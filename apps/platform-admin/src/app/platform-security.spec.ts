import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthGateway } from '@shared/core/auth/auth-gateway';
import { provideTranslations } from '@shared/core/i18n/provide-translations';
import { AUTH_REPOSITORY } from '@shared/modules/auth/repository/auth.repository';
import { AuthService } from '@shared/modules/auth/service/auth.service';
import { SESSION_ADAPTER } from '@shared/modules/auth/service/session-adapter';
import { routes } from './app.routes';
import { AuthMockRepository } from './modules/auth/repository/auth-mock.repository';
import { PlatformSessionAdapter } from './modules/auth/service/platform-session.adapter';

describe('who gets into the platform dashboard', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideTranslations(),
        { provide: AUTH_REPOSITORY, useClass: AuthMockRepository },
        { provide: SESSION_ADAPTER, useExisting: PlatformSessionAdapter },
        { provide: AuthGateway, useExisting: AuthService },
      ],
    });
  });

  const signIn = (email: string) => firstValueFrom(TestBed.inject(AuthService).login({ email, password: 'secret1' }));

  it('sends a visitor to sign in, from any page', async () => {
    const router = TestBed.inject(Router);
    for (const url of ['/', '/requests', '/salons', '/salons/new', '/salons/1', '/salons/1/edit', '/support', '/profile']) {
      await router.navigateByUrl(url);
      expect(router.url.startsWith('/login')).toBe(true);
    }
  });

  it('turns a salon account away and keeps nothing of it', async () => {
    await signIn('salon@example.com').catch(() => {});
    expect(TestBed.inject(AuthService).isAuthenticated()).toBe(false);
    expect(Object.values({ ...localStorage }).filter((value) => String(value).includes('mock-'))).toEqual([]);
  });

  it('lets the platform owner in under its own storage keys', async () => {
    await signIn('owner@example.com');
    expect(TestBed.inject(AuthService).isAuthenticated()).toBe(true);
    expect(localStorage.getItem('sp-platform-access-token')).toBe('mock-access');
    expect(localStorage.getItem('sp-access-token')).toBeNull();
  });
});
