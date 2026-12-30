import { PageQuery } from '@shared/core/list/list-service';

export enum NotificationType {
  NewBooking = 3,
  BookingCancelledByCustomer = 4,
  CardRefundFailed = 6,
  LowRating = 7,
  NewSupportMessage = 8,
}

/** The same for every user, unlike `isRead`: does somebody still have to act? */
export enum NotificationState {
  Info = 0,
  Open = 1,
  Resolved = 2,
}

export interface NotificationItem {
  id: number;
  type: NotificationType;
  /** `title` and `body` arrive already in the request's language. */
  title: string;
  body: string;
  /** Null for support messages: they show for every branch. */
  branchId: number | null;
  branchNameAr: string | null;
  branchNameEn: string | null;
  bookingId: number | null;
  bookingNumber: string | null;
  cardPaymentId: number | null;
  supportMessageId: number | null;
  state: NotificationState;
  /** The staff member who resolved it. */
  resolvedBy: string | null;
  isRead: boolean;
  /** UTC, sent without the trailing "Z": read it with `sentAt`. */
  createdAt: string;
}

export interface NotificationsQuery extends PageQuery {
  branchId?: number;
}
