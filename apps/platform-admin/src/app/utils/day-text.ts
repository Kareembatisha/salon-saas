import { translations } from '@shared/core/i18n/translations';
import { relativeDay } from '@shared/utils/date';

/** «النهارده», «امبارح» or a short date. Call in a field initializer. */
export function dayText() {
  const t = translations();
  return (value: string): string => {
    const day = relativeDay(value);
    return 'key' in day ? t(`DAYS.${day.key}`) : day.text;
  };
}
