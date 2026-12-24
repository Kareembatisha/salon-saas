import { HttpClient, provideHttpClient } from '@angular/common/http';
import { EnvironmentProviders, Injectable, inject, makeEnvironmentProviders } from '@angular/core';
import { TranslateLoader, TranslationObject, provideTranslateService } from '@ngx-translate/core';
import { Observable, forkJoin, map } from 'rxjs';

/** Loads the shared strings and the app's own. Their top-level keys must not overlap. */
@Injectable()
class MergedTranslateLoader implements TranslateLoader {
  private readonly http = inject(HttpClient);

  getTranslation(lang: string): Observable<TranslationObject> {
    return forkJoin([
      this.http.get<TranslationObject>(`i18n/shared/${lang}.json`),
      this.http.get<TranslationObject>(`i18n/${lang}.json`),
    ]).pipe(map(([shared, app]) => ({ ...shared, ...app })));
  }
}

export function provideTranslations(): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideHttpClient(),
    provideTranslateService({
      fallbackLang: 'ar',
      loader: { provide: TranslateLoader, useClass: MergedTranslateLoader },
    }),
  ]);
}
