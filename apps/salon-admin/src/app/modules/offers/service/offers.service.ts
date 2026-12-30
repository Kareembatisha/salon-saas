import { Injectable, inject } from '@angular/core';
import { ListService } from '@shared/core/list/list-service';
import { map } from 'rxjs';
import { MAX_PAGE_SIZE } from '../../services/model/service.model';
import { OfferListItem, OfferPayload, OfferStatus, OffersQuery } from '../model/offer.model';
import { OFFER_REPOSITORY } from '../repository/offer.repository';

@Injectable({ providedIn: 'root' })
export class OffersService extends ListService<OfferListItem, OffersQuery> {
  private readonly repository = inject(OFFER_REPOSITORY);

  protected fetch(query: OffersQuery) {
    return this.repository.list(query);
  }

  /** The offers, not yet over, that sell any of these services, in one branch or in all. */
  selling(serviceIds: number[], branchId?: number) {
    const statuses = [OfferStatus.Active, OfferStatus.Scheduled, OfferStatus.LimitReached, OfferStatus.Stopped];
    return this.repository
      .list({ branchId, statuses, pageNumber: 1, pageSize: MAX_PAGE_SIZE })
      .pipe(map(({ data }) => (data ?? []).filter((item) => item.services.some(({ serviceId }) => serviceIds.includes(serviceId)))));
  }

  create(payload: OfferPayload) {
    return this.mutate(this.repository.create(payload), 'OFFERS.CREATED');
  }

  update(id: number, payload: OfferPayload) {
    return this.mutate(this.repository.update(id, payload), 'OFFERS.UPDATED');
  }

  toggleStatus(offer: OfferListItem) {
    return this.mutate(this.repository.toggleStatus(offer.id), offer.stoppedAt ? 'OFFERS.RESUMED' : 'OFFERS.STOPPED_DONE');
  }

  delete(id: number) {
    return this.mutate(this.repository.delete([id]), 'OFFERS.DELETED', true);
  }
}
