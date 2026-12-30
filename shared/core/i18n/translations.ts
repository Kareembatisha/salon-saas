import { inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslateService } from '@ngx-translate/core';

/**
 * `t(key)` for text built in TypeScript (column names, select options). Used inside
 * a `computed`, it re-runs when the language loads or changes. Call in a field initializer.
 */
export function translations() {
  const translate = inject(TranslateService);
  const changed = toSignal(translate.onLangChange);
  const arrived = toSignal(translate.onTranslationChange);
  return (key: string, params?: object): string => {
    changed();
    arrived();
    return translate.instant(key, params);
  };
}
