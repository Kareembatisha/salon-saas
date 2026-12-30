import { TimeOffPayload } from '../model/barber.model';

export type LeaveWhen = 'today' | 'tomorrow' | 'days' | 'hours';

export interface LeaveForm {
  when: LeaveWhen | null;
  fromDate: string | null;
  toDate: string | null;
  fromTime: Date | null;
  toTime: Date | null;
  reason: string;
}

const clock = (value: Date) => `${String(value.getHours()).padStart(2, '0')}:${String(value.getMinutes()).padStart(2, '0')}:00`;

export const nextDay = (day: string) => new Date(Date.parse(`${day}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);

/** The request body, or the i18n key of what is missing. */
export function leavePayload(form: LeaveForm, today: string): TimeOffPayload | string {
  const { when } = form;
  if (!when) return 'BARBERS.PICK_WHEN';

  const fromDate = when === 'today' ? today : when === 'tomorrow' ? nextDay(today) : form.fromDate;
  const toDate = when === 'days' ? (form.toDate ?? fromDate) : fromDate;
  if (!fromDate || !toDate || toDate < fromDate) return 'BARBERS.LEAVE_DATES';

  let startTime: string | null = null;
  let endTime: string | null = null;
  if (when === 'hours') {
    if (!form.fromTime || !form.toTime || clock(form.fromTime) === clock(form.toTime)) return 'BARBERS.TIMES_INVALID';
    startTime = clock(form.fromTime);
    endTime = clock(form.toTime);
  }

  return { fromDate, toDate, startTime, endTime, reason: form.reason.trim() || null };
}
