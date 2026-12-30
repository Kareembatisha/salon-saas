import { Injectable, inject } from '@angular/core';
import { MockDb } from '../../../mock/db';
import { reply, replyPage } from '@shared/mock/mock-responses';
import { RefundsQuery } from '../model/card-refund.model';
import { CardRefundRepository } from './card-refund.repository';

@Injectable({ providedIn: 'root' })
export class CardRefundMockRepository implements CardRefundRepository {
  private readonly db = inject(MockDb);

  list(query: RefundsQuery) {
    const rows = this.db.refunds.filter((r) => query.branchId === undefined || r.branchId === query.branchId);
    return replyPage(rows, query, { count: rows.length, amount: rows.reduce((sum, r) => sum + r.amount, 0) });
  }

  retry(paymentId: number) {
    return this.settle(paymentId);
  }

  markRefunded(paymentId: number) {
    return this.settle(paymentId);
  }

  private settle(paymentId: number) {
    this.db.refunds = this.db.refunds.filter((r) => r.paymentId !== paymentId);
    return reply(null);
  }
}
