import { NotificationItem, NotificationType } from '../model/notification.model';
import { targetOf } from './notification-target';

const item = (type: NotificationType, bookingId: number | null, supportMessageId: number | null = null) =>
  ({ type, bookingId, supportMessageId }) as NotificationItem;

describe('notification target', () => {
  it('opens the booking, the reviews or the support inbox', () => {
    expect(targetOf(item(NotificationType.NewBooking, 4))).toBe('/bookings/4');
    expect(targetOf(item(NotificationType.LowRating, null))).toBe('/reviews');
    expect(targetOf(item(NotificationType.NewSupportMessage, null, 1))).toBe('/support');
    expect(targetOf(item(NotificationType.CardRefundFailed, null))).toBeNull();
  });
});
