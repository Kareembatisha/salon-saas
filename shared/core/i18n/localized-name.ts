import { inject } from '@angular/core';
import { LanguageService } from '@shared/core/i18n/language.service';

/** `name(row)` picks `nameAr` or `nameEn`. Call in a field initializer; it follows the language in templates. */
export function localizedName() {
  const languages = inject(LanguageService);
  return (item: { nameAr: string; nameEn: string }): string => (languages.language() === 'ar' ? item.nameAr : item.nameEn);
}
