import { NotificationType } from '../model/notification.model';

export interface NotificationLook {
  icon: string;
  tone: 'primary' | 'danger' | 'warning' | 'neutral';
}

const LOOKS: Record<NotificationType, NotificationLook> = {
  [NotificationType.NewBooking]: { icon: 'pi pi-calendar', tone: 'primary' },
  [NotificationType.BookingCancelledByCustomer]: { icon: 'pi pi-times', tone: 'neutral' },
  [NotificationType.CardRefundFailed]: { icon: 'pi pi-exclamation-triangle', tone: 'danger' },
  [NotificationType.LowRating]: { icon: 'pi pi-star', tone: 'warning' },
  [NotificationType.NewSupportMessage]: { icon: 'pi pi-inbox', tone: 'neutral' },
};

/** A type the server adds later still shows, with the bell. */
export function lookOf(type: NotificationType): NotificationLook {
  return LOOKS[type] ?? { icon: 'pi pi-bell', tone: 'neutral' };
}
