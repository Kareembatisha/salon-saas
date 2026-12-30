import { WorkingHour } from '../model/branch.model';

/** The week as the screens list it. */
export const WEEK = [6, 0, 1, 2, 3, 4, 5];

export const shortTime = (time: string | null): string => time?.slice(0, 5) ?? '';

export const closesNextDay = ({ isOpen, openTime, closeTime }: WorkingHour): boolean =>
  isOpen && !!openTime && !!closeTime && shortTime(closeTime) <= shortTime(openTime);

export function sortHours(hours: readonly WorkingHour[]): WorkingHour[] {
  return [...hours].sort((a, b) => WEEK.indexOf(a.dayOfWeek) - WEEK.indexOf(b.dayOfWeek));
}

/** `22:30` → `10:30 م`. */
export function clockLabel(time: string | null, lang: string): string {
  const [hour, minute] = shortTime(time).split(':').map(Number);
  const suffix = lang === 'ar' ? (hour < 12 ? 'ص' : 'م') : hour < 12 ? 'am' : 'pm';
  return `${hour % 12 || 12}${minute ? ':' + String(minute).padStart(2, '0') : ''} ${suffix}`;
}

/** The weekday (0 = Sunday) and `HH:mm` in Cairo, where the salons are. */
export function cairoNow(now = new Date()): { day: number; time: string } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Africa/Cairo',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? '';
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(part('weekday'));
  return { day, time: `${part('hour')}:${part('minute')}` };
}

/** Whether the branch is open at `now`, and until when. */
export function openUntil(hours: readonly WorkingHour[], now = new Date()): string | null {
  const { day, time } = cairoNow(now);
  const on = (dayOfWeek: number) => hours.find((hour) => hour.dayOfWeek === dayOfWeek && hour.isOpen);

  const yesterday = on((day + 6) % 7);
  if (yesterday && closesNextDay(yesterday) && time < shortTime(yesterday.closeTime)) return shortTime(yesterday.closeTime);
  const today = on(day);
  if (!today || time < shortTime(today.openTime)) return null;
  return closesNextDay(today) || time < shortTime(today.closeTime) ? shortTime(today.closeTime) : null;
}
