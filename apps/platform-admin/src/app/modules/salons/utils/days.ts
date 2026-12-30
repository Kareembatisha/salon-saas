import { cairoToday } from '@shared/utils/date';

/** Whole Cairo days from one moment to another; negative when `to` is earlier. */
export function daysBetween(from: Date | string, to: Date | string): number {
  const day = (value: Date | string) => Date.parse(cairoToday(new Date(value)));
  return Math.round((day(to) - day(from)) / 86_400_000);
}

/** Which wording a count of days takes: Arabic names one and two without a number. */
export function dayForm(days: number): 'TODAY' | 'ONE' | 'TWO' | 'FEW' | 'MANY' {
  if (days <= 0) return 'TODAY';
  if (days === 1) return 'ONE';
  if (days === 2) return 'TWO';
  return days <= 10 ? 'FEW' : 'MANY';
}
