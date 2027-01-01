import { Bar } from '@shared/components/bar-chart/bar-chart';
import { dayMonth } from '@shared/utils/date';
import { SETUP_STEPS } from '../../salons/utils/salon';
import { SalonSetup } from '../../salons/model/salon.model';
import { Overview, SalonIssue } from '../model/overview.model';

export const ISSUE_TONES = {
  [SalonIssue.NeverSignedIn]: 'danger',
  [SalonIssue.SetupIncomplete]: 'warning',
  [SalonIssue.Quiet]: 'neutral',
} as const;

export const missingSteps = (setup: SalonSetup) => SETUP_STEPS.filter((step) => !setup[step]);

/** Whole days since a UTC time, and which Arabic count form says it. */
export function daysSince(value: string, now = Date.now()): { count: number; form: 'TODAY' | 'ONE' | 'TWO' | 'FEW' | 'MANY' } {
  const count = Math.max(0, Math.floor((now - Date.parse(value)) / 86_400_000));
  const form = count === 0 ? 'TODAY' : count === 1 ? 'ONE' : count === 2 ? 'TWO' : count <= 10 ? 'FEW' : 'MANY';
  return { count, form };
}

/** One bar a day: the first and each month's first say the month, the rest only the day. */
export function dailyBars(days: Overview['dailyBookings']): Bar[] {
  return days.map(({ date, count }, index) => {
    const day = Number(date.slice(8, 10));
    const axis = index === 0 || day === 1 ? dayMonth(date) : String(day);
    const current = index === days.length - 1;
    return { label: dayMonth(date), axis, value: count, current, past: !current };
  });
}
