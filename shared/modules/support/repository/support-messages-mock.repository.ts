import { Injectable } from '@angular/core';
import { matches, reply, replyPage } from '@shared/mock/mock-responses';
import { MessageStatus, MessagesQuery, SupportMessage } from '../model/support-message.model';
import { SupportMessagesRepository } from './support-messages.repository';

const message = (id: number, customerName: string, text: string, status = MessageStatus.New): SupportMessage => ({
  id, customerName, message: text, status, email: `customer${id}@example.com`, countryCode: '+20',
  phoneNumber: `+20100000000${id}`, createdAt: new Date(Date.now() - id * 86_400_000).toISOString(), handledByName: null,
});

/** Behaves like the messages endpoints of either dashboard. */
@Injectable({ providedIn: 'root' })
export class SupportMessagesMockRepository implements SupportMessagesRepository {
  private rows = [
    message(1, 'أحمد سامي', 'عايز أغير ميعاد الحجز ومش لاقي الزرار.'),
    message(2, 'محمد علي', 'المبلغ اتخصم مرتين من المحفظة.'),
    message(3, 'كريم حسن', 'شكرًا على الخدمة.', MessageStatus.Handled),
  ];

  messages(query: MessagesQuery) {
    const rows = this.rows.filter(
      (m) => (query.status === undefined || m.status === query.status) && matches(query.search, m.customerName, m.phoneNumber, m.message),
    );
    return replyPage(rows, query, { newCount: this.rows.filter((m) => m.status === MessageStatus.New).length });
  }

  markHandled(ids: number[]) {
    this.rows = this.rows.map((m) => (ids.includes(m.id) ? { ...m, status: MessageStatus.Handled } : m));
    return reply(null);
  }

  deleteMessages(ids: number[]) {
    this.rows = this.rows.filter((m) => !ids.includes(m.id));
    return reply(null);
  }
}
