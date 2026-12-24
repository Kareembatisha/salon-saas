import { DOCUMENT, Injectable, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { readPreference, savePreference } from '@shared/utils/preference';

export type Language = 'ar' | 'en';
export type Direction = 'rtl' | 'ltr';
const KEY = 'sp-lang';

/** Arabic is the default. The direction follows the language. */
@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly document = inject(DOCUMENT);
  private readonly translate = inject(TranslateService);
  private readonly current = signal<Language>(readPreference(KEY) === 'en' ? 'en' : 'ar');
  readonly language = this.current.asReadonly();

  constructor() {
    this.apply(this.current());
  }

  use(language: Language): void {
    this.current.set(language);
    this.apply(language);
    savePreference(KEY, language);
  }

  private apply(language: Language): void {
    const root = this.document.documentElement;
    root.lang = language;
    root.dir = language === 'ar' ? 'rtl' : 'ltr';
    this.translate.use(language);
  }
}
