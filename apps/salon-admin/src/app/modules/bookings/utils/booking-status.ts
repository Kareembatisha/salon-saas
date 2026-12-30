import { BookingStatus } from '../model/booking.model';

export type Tone = 'success' | 'warning' | 'neutral' | 'danger';

/** Colour marks what is happening now and what needs doing; a confirmed booking is the normal case. */
export function statusTone(status: BookingStatus, inProgress: boolean): Tone {
  if (inProgress) return 'success';
  if (status === BookingStatus.AwaitingPayment) return 'warning';
  return status === BookingStatus.NoShow || status === BookingStatus.Cancelled ? 'danger' : 'neutral';
}

export const statusKey = (status: BookingStatus, inProgress: boolean): string =>
  inProgress ? 'BOOKINGS.IN_PROGRESS' : `BOOKINGS.STATUS_${status}`;
