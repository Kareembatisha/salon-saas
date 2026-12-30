import { Injectable, inject } from '@angular/core';
import { LanguageService } from '@shared/core/i18n/language.service';
import { reply, replyPage } from '@shared/mock/mock-responses';
import { NotificationItem, NotificationState, NotificationType, NotificationsQuery } from '../model/notification.model';
import { NotificationRepository } from './notification.repository';

const HOUR = 60;

/** The server answers in the request's language. */
const ENGLISH: Record<number, [title: string, body: string]> = {
  5: ['New booking', 'Booking #1051 was confirmed when it was paid.'],
  4: ['A refund needs action', 'Refunding booking #1039 automatically failed.'],
  3: ['New support message', 'A new message from Mohamed Ali.'],
  2: ['Low rating', 'Booking #1038 got a low rating.'],
  1: ['The customer cancelled', 'Booking #1039 was cancelled and the refund was sent.'],
};

/** Sent this long ago, written the way the server writes it: UTC with no "Z". */
const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString().replace('Z', '');

const item = (row: Pick<NotificationItem, 'id' | 'type' | 'title' | 'body' | 'createdAt'> & Partial<NotificationItem>): NotificationItem => ({
  branchId: 1,
  branchNameAr: 'فرع المعادي',
  branchNameEn: 'Maadi branch',
  bookingId: null,
  bookingNumber: null,
  cardPaymentId: null,
  supportMessageId: null,
  state: NotificationState.Info,
  resolvedBy: null,
  isRead: false,
  ...row,
});

const about = (bookingId: number) => ({ bookingId, bookingNumber: String(1000 + bookingId) });

@Injectable({ providedIn: 'root' })
export class NotificationMockRepository implements NotificationRepository {
  private readonly languages = inject(LanguageService);
  private rows = [
    item({ id: 5, type: NotificationType.NewBooking, title: 'حجز جديد', body: 'تم تأكيد الحجز #1051 فور الدفع.', createdAt: ago(2), ...about(51) }),
    item({ id: 4, type: NotificationType.CardRefundFailed, title: 'استرداد يحتاج إجراء', body: 'فشل استرداد مبلغ الحجز #1039 تلقائيًا.', createdAt: ago(45), state: NotificationState.Open, cardPaymentId: 1, ...about(39) }),
    item({ id: 3, type: NotificationType.NewSupportMessage, title: 'رسالة دعم جديدة', body: 'رسالة جديدة من محمد علي.', createdAt: ago(3 * HOUR), state: NotificationState.Open, supportMessageId: 1, branchId: null, branchNameAr: null, branchNameEn: null }),
    item({ id: 2, type: NotificationType.LowRating, title: 'تقييم منخفض', body: 'حصل الحجز #1038 على تقييم منخفض.', createdAt: ago(26 * HOUR), state: NotificationState.Open, isRead: true, ...about(38) }),
    item({ id: 1, type: NotificationType.BookingCancelledByCustomer, title: 'ألغى العميل الحجز', body: 'ألغى العميل الحجز #1039 وتم إرسال المبلغ المسترد.', createdAt: ago(30 * HOUR), state: NotificationState.Resolved, resolvedBy: 'منى سمير', isRead: true, ...about(39) }),
  ];

  list(query: NotificationsQuery) {
    const english = this.languages.language() === 'en';
    return replyPage(this.in(query.branchId).map((row) => (english ? { ...row, title: ENGLISH[row.id][0], body: ENGLISH[row.id][1] } : { ...row })), query);
  }

  unreadCount(branchId?: number) {
    return reply({ unreadCount: this.in(branchId).filter((row) => !row.isRead).length });
  }

  markRead(ids?: number[], branchId?: number) {
    (ids ? this.rows.filter((row) => ids.includes(row.id)) : this.in(branchId)).forEach((row) => (row.isRead = true));
    return reply(null);
  }

  /** One branch's rows, plus those that belong to none. */
  private in(branchId?: number): NotificationItem[] {
    return this.rows.filter((row) => branchId === undefined || row.branchId === null || row.branchId === branchId);
  }
}
