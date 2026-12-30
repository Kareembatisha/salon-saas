import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { AuthGateway } from '@shared/core/auth/auth-gateway';
import { provideFeedback } from '@shared/core/feedback/provide-feedback';
import { provideApiConfig } from '@shared/core/http/api-config';
import { LanguageService } from '@shared/core/i18n/language.service';
import { PrimeLocaleService } from '@shared/core/i18n/primeng-locale.service';
import { provideTranslations } from '@shared/core/i18n/provide-translations';
import { errorInterceptor } from '@shared/core/interceptors/error.interceptor';
import { langInterceptor } from '@shared/core/interceptors/lang.interceptor';
import { tokenInterceptor } from '@shared/core/interceptors/token.interceptor';
import { ACCENT_CHOICE } from '@shared/core/theme/accent.service';
import { provideInkTheme } from '@shared/core/theme/provide-ink-theme';
import { ThemeService } from '@shared/core/theme/theme.service';
import { SHELL_NAV } from '@shared/layout/shell';
import { AuthService } from '@shared/modules/auth/service/auth.service';
import { SESSION_ADAPTER } from '@shared/modules/auth/service/session-adapter';
import { SUPPORT_MESSAGES_PATH } from '@shared/modules/support/repository/support-messages.repository';
import { environment } from '../environments/environment';
import { DATA_PROVIDERS } from './app.providers';
import { routes } from './app.routes';
import { PLATFORM_NAV } from './layout/nav.config';
import { PlatformSessionAdapter } from './modules/auth/service/platform-session.adapter';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideTranslations(),
    // Token first; the error interceptor sees the answer last and retries after a refresh.
    provideHttpClient(withInterceptors([tokenInterceptor, langInterceptor, errorInterceptor])),
    provideApiConfig({ apiUrl: environment.apiUrl }),
    ...DATA_PROVIDERS,
    { provide: SESSION_ADAPTER, useExisting: PlatformSessionAdapter },
    { provide: AuthGateway, useExisting: AuthService },
    { provide: SHELL_NAV, useValue: PLATFORM_NAV },
    { provide: SUPPORT_MESSAGES_PATH, useValue: '/platform/support/messages' },
    provideInkTheme(),
    // The platform keeps one look, so there is no colour to pick.
    { provide: ACCENT_CHOICE, useValue: false },
    provideFeedback(),
    provideAppInitializer(() => {
      inject(LanguageService);
      inject(PrimeLocaleService);
      inject(ThemeService);
      // Restores a saved session before the first route is checked.
      inject(AuthService);
    }),
  ],
};
