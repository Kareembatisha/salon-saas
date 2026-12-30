import { Injectable, inject } from '@angular/core';
import { BadgeCountersService } from '../../overview/service/badge-counters.service';
import { map, tap } from 'rxjs';
import { ListService } from '@shared/core/list/list-service';
import { RefundRow, RefundsQuery } from '../model/card-refund.model';
import { CARD_REFUND_REPOSITORY } from '../repository/card-refund.repository';

@Injectable({ providedIn: 'root' })
export class CardRefundsService extends ListService<RefundRow, RefundsQuery> {
  private readonly repository = inject(CARD_REFUND_REPOSITORY);
  private readonly badges = inject(BadgeCountersService);

  protected fetch(query: RefundsQuery) {
    return this.repository
      .list(query)
      .pipe(map((res) => ({ ...res, data: res.data?.map((refund) => ({ ...refund, id: refund.paymentId })) ?? null })));
  }

  retry(paymentId: number) {
    return this.mutate(this.repository.retry(paymentId).pipe(tap(() => this.badges.refresh())), 'REFUNDS.RETRIED', true);
  }

  markRefunded(paymentId: number) {
    return this.mutate(this.repository.markRefunded(paymentId).pipe(tap(() => this.badges.refresh())), 'REFUNDS.MARKED', true);
  }
}
