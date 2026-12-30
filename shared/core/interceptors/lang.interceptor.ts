import { HttpInterceptorFn } from '@angular/common/http';
import { readStoredLanguage } from '../i18n/stored-language';

/**
 * `lang` localizes data, `Accept-Language` localizes the API's messages.
 * It reads storage directly: injecting LanguageService here would be a cycle,
 * because loading the translations goes through this very interceptor.
 */
export const langInterceptor: HttpInterceptorFn = (req, next) => {
  const lang = readStoredLanguage();
  return next(req.clone({ setHeaders: { lang, 'Accept-Language': lang } }));
};
