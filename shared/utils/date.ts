/** API days are `yyyy-MM-dd`. */
export function toIsoDay(date: Date | null): string | null {
  if (!date) return null;
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function fromIsoDay(day: string | null | undefined): Date | null {
  if (!day) return null;
  const [year, month, date] = day.slice(0, 10).split('-').map(Number);
  return new Date(year, month - 1, date);
}

/** Today in Cairo, where the salons are. */
export const cairoToday = (now = new Date()): string => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(now);

/** `dd/MM` for short ranges. */
export const dayMonth = (day: string): string => `${day.slice(8, 10)}/${day.slice(5, 7)}`;

/** The API sends UTC times without the `Z`, which a browser would read as local. */
export const asUtc = (value: string): string => (/(Z|[+-]\d{2}:?\d{2})$/.test(value) ? value : `${value}Z`);

const DAY_MS = 86_400_000;

/** Where a server time falls seen from `now`: today, yesterday, or an earlier day written short. */
export function relativeDay(value: string, now = new Date()): { key: 'TODAY' | 'YESTERDAY' } | { text: string } {
  const day = cairoToday(new Date(asUtc(value)));
  const today = cairoToday(now);
  if (day === today) return { key: 'TODAY' };
  if (day === cairoToday(new Date(now.getTime() - DAY_MS))) return { key: 'YESTERDAY' };
  return { text: day.slice(0, 4) === today.slice(0, 4) ? dayMonth(day) : `${dayMonth(day)}/${day.slice(0, 4)}` };
}
