import { ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideFeedback } from '@shared/core/feedback/provide-feedback';
import { PrimeLocaleService } from '@shared/core/i18n/primeng-locale.service';
import { provideTranslations } from '@shared/core/i18n/provide-translations';
import { provideInkTheme } from '@shared/core/theme/provide-ink-theme';

import { MOCK_BRANCHES } from './mock/branches.mock';
import { BranchStore } from './shared/branch/branch.store';
import { MOCK_SESSION } from './mock/session.mock';
import { SessionStore } from './shared/session/session.store';
import { LanguageService } from '@shared/core/i18n/language.service';
import { AccentService } from '@shared/core/theme/accent.service';
import { ThemeService } from '@shared/core/theme/theme.service';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideTranslations(),
    provideInkTheme(),
    provideFeedback(),
    provideAppInitializer(() => {
      inject(LanguageService);
      inject(PrimeLocaleService);
      inject(ThemeService);
      inject(AccentService);
      inject(SessionStore).start(MOCK_SESSION);
      inject(BranchStore).load(MOCK_BRANCHES);
    }),
  ],
};
