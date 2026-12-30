import { cairoToday, fromIsoDay } from '@shared/utils/date';
import { MAX_CUSTOM_DAYS } from '../model/report.model';

export type RangeProblem = 'required' | 'order' | 'future' | 'tooLong' | null;

/** For a custom period: both days, in order, none after today, a year at most. */
export function rangeProblem(from: Date | null, to: Date | null, today = fromIsoDay(cairoToday())!): RangeProblem {
  if (!from || !to) return 'required';
  if (to < from) return 'order';
  if (to > today) return 'future';
  return (to.getTime() - from.getTime()) / 86_400_000 + 1 > MAX_CUSTOM_DAYS ? 'tooLong' : null;
}
