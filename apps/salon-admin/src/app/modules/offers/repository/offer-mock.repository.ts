import { Injectable, inject } from '@angular/core';
import { cairoToday } from '@shared/utils/date';
import { MockDb, MockOffer } from '../../../mock/db';
import { matches, mockFailure, reply, replyPage } from '@shared/mock/mock-responses';
import { OfferPayload, OfferStatus, OffersQuery } from '../model/offer.model';
import { OfferRepository } from './offer.repository';

@Injectable({ providedIn: 'root' })
export class OfferMockRepository implements OfferRepository {
  private readonly db = inject(MockDb);
  private readonly fail = mockFailure();

  list(query: OffersQuery) {
    const inBranch = this.db.offers.filter((offer) => query.branchId === undefined || offer.branchId === query.branchId);
    const count = (...statuses: OfferStatus[]) => inBranch.filter((offer) => statuses.includes(statusOf(offer))).length;
    const rows = inBranch
      .filter((offer) => matches(query.search, offer.nameAr, offer.nameEn))
      .map((offer) => {
        const bundle = this.db.bundle(offer.branchId, offer.serviceIds);
        const savingPercent = bundle.originalPrice ? Math.round((1 - offer.price / bundle.originalPrice) * 100) : 0;
        return { ...offer, ...bundle, savingPercent, status: statusOf(offer) };
      })
      .filter((offer) => !query.statuses || query.statuses.includes(offer.status));
    return replyPage(rows, query, {
      all: inBranch.length,
      active: count(OfferStatus.Active),
      scheduled: count(OfferStatus.Scheduled),
      endedOrFull: count(OfferStatus.Ended, OfferStatus.LimitReached, OfferStatus.Stopped),
    });
  }

  create({ image, removeImage, branchId, ...payload }: OfferPayload) {
    if (payload.startDate < cairoToday()) return this.fail(400, 'The start date is in the past', { startDate: 'The start date is in the past' });
    const problem = this.problem(branchId!, payload);
    if (problem) return this.fail(400, problem, { price: problem });
    const id = this.db.nextId();
    this.db.offers.push({ ...payload, id, branchId: branchId!, imageUrl: image ? URL.createObjectURL(image) : null, bookingsCount: 0, stoppedAt: null });
    return reply(id);
  }

  update(id: number, { image, removeImage, branchId, ...payload }: OfferPayload) {
    const offer = this.db.offers.find((item) => item.id === id);
    if (!offer) return this.fail(404, 'Offer not found');
    const problem = this.problem(offer.branchId, payload);
    if (problem) return this.fail(400, problem, { price: problem });
    Object.assign(offer, payload);
    if (image) offer.imageUrl = URL.createObjectURL(image);
    else if (removeImage) offer.imageUrl = null;
    return reply(null);
  }

  toggleStatus(id: number) {
    const offer = this.db.offers.find((item) => item.id === id);
    if (!offer) return this.fail(404, 'Offer not found');
    if (offer.stoppedAt && !this.db.allActive(offer.branchId, offer.serviceIds)) return this.fail(400, 'A chosen service is stopped in this branch');
    offer.stoppedAt = offer.stoppedAt ? null : new Date().toISOString();
    return reply(null);
  }

  delete(ids: number[]) {
    if (this.db.offers.some((offer) => ids.includes(offer.id) && offer.bookingsCount > 0)) {
      return this.fail(409, 'An offer with bookings cannot be deleted. Stop it instead.');
    }
    this.db.offers = this.db.offers.filter((offer) => !ids.includes(offer.id));
    return reply(null);
  }

  private problem(branchId: number, { serviceIds, price, startDate, endDate }: Omit<OfferPayload, 'image'>): string | null {
    if (!serviceIds.length) return 'Choose at least one service';
    if (!this.db.allActive(branchId, serviceIds)) return 'A chosen service is stopped in this branch';
    if (endDate && endDate < startDate) return 'The end date is before the start date';
    return price < this.db.bundle(branchId, serviceIds).originalPrice ? null : 'The price must be below the services total';
  }
}

function statusOf({ stoppedAt, endDate, startDate, maxBookings, bookingsCount }: MockOffer): OfferStatus {
  const today = cairoToday();
  if (stoppedAt) return OfferStatus.Stopped;
  if (endDate && endDate < today) return OfferStatus.Ended;
  if (maxBookings !== null && bookingsCount >= maxBookings) return OfferStatus.LimitReached;
  return startDate > today ? OfferStatus.Scheduled : OfferStatus.Active;
}
