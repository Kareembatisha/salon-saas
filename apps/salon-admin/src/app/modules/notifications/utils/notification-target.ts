import { NotificationItem, NotificationType } from '../model/notification.model';

/** The page a notification opens, if any. */
export function targetOf({ type, bookingId, supportMessageId }: NotificationItem): string | null {
  if (type === NotificationType.NewSupportMessage) return supportMessageId === null ? null : '/support';
  if (bookingId !== null) return `/bookings/${bookingId}`;
  return type === NotificationType.LowRating ? '/reviews' : null;
}
