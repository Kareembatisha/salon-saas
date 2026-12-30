import { ApplicationRef, DOCUMENT, Injectable, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { catchError, of } from 'rxjs';
import { crossFade } from '@shared/utils/cross-fade';
import { savePreference } from '@shared/utils/preference';
import { LANGUAGE_KEY, Language, readStoredLanguage } from './stored-language';

export type { Language };
export type Direction = 'rtl' | 'ltr';

/** Arabic is the default. The direction follows the language. */
@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly document = inject(DOCUMENT);
  private readonly translate = inject(TranslateService);
  private readonly app = inject(ApplicationRef);
  private readonly current = signal<Language>(readStoredLanguage());
  readonly language = this.current.asReadonly();

  constructor() {
    this.apply(this.current());
  }

  /** Loads the words first, so direction and text change in the same frame. */
  use(language: Language): void {
    savePreference(LANGUAGE_KEY, language);
    this.translate
      .reloadLang(language)
      .pipe(catchError(() => of(null)))
      .subscribe(() =>
        crossFade(this.document, () => {
          this.current.set(language);
          this.apply(language);
          this.app.tick();
        }),
      );
  }

  private apply(language: Language): void {
    const root = this.document.documentElement;
    root.lang = language;
    root.dir = language === 'ar' ? 'rtl' : 'ltr';
    this.translate.use(language);
  }
}
