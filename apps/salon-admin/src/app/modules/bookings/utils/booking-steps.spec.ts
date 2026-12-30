import { BookingStatus } from '../model/booking.model';
import { bookingSteps } from './booking-steps';

describe('booking steps', () => {
  const current = (status: BookingStatus, inProgress = false) => bookingSteps(status, inProgress).findIndex((step) => step.current);

  it('follows the booking from confirmed to completed', () => {
    expect(current(BookingStatus.Confirmed)).toBe(0);
    expect(current(BookingStatus.Confirmed, true)).toBe(1);
    expect(current(BookingStatus.Completed)).toBe(2);
  });

  it('has none for a booking that ended another way', () => {
    expect(bookingSteps(BookingStatus.Cancelled, false)).toEqual([]);
    expect(bookingSteps(BookingStatus.NoShow, false)).toEqual([]);
  });
});
