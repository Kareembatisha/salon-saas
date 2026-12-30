import { WEEK } from '../../branches/utils/branch-hours';
import { BarberWorkingDay } from '../model/barber.model';

/** A week in the branch's own order, at the branch's hours unless a day says otherwise. */
export function toWeek(saved: BarberWorkingDay[] = []): BarberWorkingDay[] {
  return WEEK.map((dayOfWeek) => saved.find((day) => day.dayOfWeek === dayOfWeek) ?? { dayOfWeek, isWorking: true, startTime: null, endTime: null });
}

export const isDefaultWeek = (days: BarberWorkingDay[]): boolean => days.every((d) => d.isWorking && !d.startTime && !d.endTime);

/** A day with only one of its two times cannot be saved. */
export const halfFilled = (days: BarberWorkingDay[]): boolean => days.some((d) => d.isWorking && !d.startTime !== !d.endTime);
