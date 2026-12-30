import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, inject, isDevMode, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideFeedback } from '@shared/core/feedback/provide-feedback';
import { PrimeLocaleService } from '@shared/core/i18n/primeng-locale.service';
import { provideTranslations } from '@shared/core/i18n/provide-translations';
import { provideInkTheme } from '@shared/core/theme/provide-ink-theme';

import { LanguageService } from '@shared/core/i18n/language.service';
import { AccentService } from '@shared/core/theme/accent.service';
import { ThemeService } from '@shared/core/theme/theme.service';
import { AuthGateway } from '@shared/core/auth/auth-gateway';
import { SHELL_NAV } from '@shared/layout/shell';
import { AuthService } from '@shared/modules/auth/service/auth.service';
import { SESSION_ADAPTER } from '@shared/modules/auth/service/session-adapter';
import { provideApiConfig } from '@shared/core/http/api-config';
import { errorInterceptor } from '@shared/core/interceptors/error.interceptor';
import { langInterceptor } from '@shared/core/interceptors/lang.interceptor';
import { tokenInterceptor } from '@shared/core/interceptors/token.interceptor';

import { environment } from '../environments/environment';
import { DATA_PROVIDERS } from './app.providers';
import { routes } from './app.routes';
import { SALON_NAV } from './layout/nav.config';
import { SalonSessionAdapter } from './modules/auth/service/salon-session.adapter';

const DESIGN_SYSTEM = { path: '/design-system', icon: 'pi pi-palette', labelKey: 'DS.TITLE' };

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideTranslations(),
    // Token first; the error interceptor sees the answer last and retries after a refresh.
    provideHttpClient(withInterceptors([tokenInterceptor, langInterceptor, errorInterceptor])),
    provideApiConfig({ apiUrl: environment.apiUrl }),
    ...DATA_PROVIDERS,
    { provide: SESSION_ADAPTER, useExisting: SalonSessionAdapter },
    { provide: AuthGateway, useExisting: AuthService },
    { provide: SHELL_NAV, useFactory: () => (isDevMode() ? { ...SALON_NAV, devPage: DESIGN_SYSTEM } : SALON_NAV) },
    provideInkTheme(),
    provideFeedback(),
    provideAppInitializer(() => {
      inject(LanguageService);
      inject(PrimeLocaleService);
      inject(ThemeService);
      inject(AccentService);
      // Restores a saved session before the first route is checked.
      inject(AuthService);
    }),
  ],
};
