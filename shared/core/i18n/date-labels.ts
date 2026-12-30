import { inject } from '@angular/core';
import { LanguageService } from '@shared/core/i18n/language.service';

/** Days and hours of an ISO timestamp, as the salon reads them: Cairo time, Latin digits. */
export function dateLabels() {
  const languages = inject(LanguageService);
  const format = (value: string, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(languages.language() === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { timeZone: 'Africa/Cairo', ...options }).format(
      new Date(value),
    )
      // Arabic numeric dates carry direction marks that show them back to front.
      .replace(/\u200f/g, '');
  return {
    date: (value: string) => format(value, { day: '2-digit', month: '2-digit', year: 'numeric' }),
    time: (value: string) => format(value, { hour: '2-digit', minute: '2-digit' }),
    full: (value: string) => format(value, { day: 'numeric', month: 'long', year: 'numeric' }),
    long: (value: string) => format(value, { weekday: 'long', day: 'numeric', month: 'long' }),
    /** A salon-local "HH:mm:ss", shown as written. */
    clock: (value: string, minutes = true) =>
      format(`2000-01-01T${value}Z`, { timeZone: 'UTC', hour: 'numeric', ...(minutes ? { minute: '2-digit' } : {}) }),
    month: (value: string) => format(value, { month: 'long', year: 'numeric' }),
    monthName: (value: string) => format(value, { month: 'long' }),
    /** Two `yyyy-MM-dd` days, sharing the month or the year where they can. */
    range: (from: string, to: string) =>
      new Intl.DateTimeFormat(languages.language() === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', {
        timeZone: 'UTC',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
        .formatRange(new Date(from), new Date(to))
        .replace(/\u200f/g, ''),
  };
}
