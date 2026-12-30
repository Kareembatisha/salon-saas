import { BookingStatus } from '../model/booking.model';
import { statusKey } from './booking-status';

export interface BookingStep {
  key: string;
  reached: boolean;
  current: boolean;
}

/** Where the booking is in its life; none when it ended another way (the page says how). */
export function bookingSteps(status: BookingStatus, inProgress: boolean): BookingStep[] {
  if (status !== BookingStatus.Confirmed && status !== BookingStatus.Completed) return [];
  const at = status === BookingStatus.Completed ? 2 : inProgress ? 1 : 0;
  return [statusKey(BookingStatus.Confirmed, false), statusKey(BookingStatus.Confirmed, true), statusKey(BookingStatus.Completed, false)].map(
    (key, index) => ({ key, reached: index <= at, current: index === at }),
  );
}
