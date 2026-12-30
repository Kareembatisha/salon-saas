import { cairoToday } from '@shared/utils/date';

/** When a booking's services are over, as an ISO timestamp. */
export const bookingEnd = (startAt: string, durationMinutes: number): string =>
  new Date(new Date(startAt).getTime() + durationMinutes * 60_000).toISOString();

/** The salon's (Cairo) day of a timestamp, `yyyy-MM-dd`. */
export const bookingDay = (startAt: string): string => cairoToday(new Date(startAt));

const HAS_OFFSET = /(Z|[+-]\d{2}:?\d{2})$/;

/** The API's audit times are UTC but say so nowhere. */
export const utcInstant = (value: string): string => (HAS_OFFSET.test(value) ? value : `${value}Z`);

/** The Cairo clock at an instant, written as the API writes slot times: `yyyy-MM-ddTHH:mm:ss`. */
export const salonWallTime = (instant: Date): string =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'Africa/Cairo', dateStyle: 'short', timeStyle: 'medium' }).format(instant).replace(' ', 'T');

/** A booking time is Cairo wall time without an offset, so it is read that way wherever the computer is. */
export function salonInstant(value: string): string {
  if (HAS_OFFSET.test(value)) return value;
  const wall = Date.parse(`${value}Z`);
  const offsetAt = (time: number) => Date.parse(`${salonWallTime(new Date(time))}Z`) - time;
  // Twice, so a time next to a clock change lands on the right side of it.
  return new Date(wall - offsetAt(wall - offsetAt(wall))).toISOString();
}
