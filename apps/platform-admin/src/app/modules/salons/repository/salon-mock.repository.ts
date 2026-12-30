import { Injectable, inject } from '@angular/core';
import { matches, mockFailure, reply, replyPage } from '@shared/mock/mock-responses';
import { PlatformDb } from '../../../mock/platform-db';
import { FREE_MONTHS, REJECT_REASON_MAX_LENGTH, SalonDetails, SalonListItem, SalonStatus, SalonsQuery } from '../model/salon.model';
import { SALON_COUNTS, SalonAction, addMonths, can } from '../utils/salon-status';
import { SalonRepository } from './salon.repository';

const TRIAL_DAYS = 30;

/** Behaves like the platform's salon endpoints. */
@Injectable({ providedIn: 'root' })
export class SalonMockRepository implements SalonRepository {
  private readonly db = inject(PlatformDb);
  private readonly fail = mockFailure();

  list(query: SalonsQuery) {
    const plan = this.db.data.plans.find((item) => item.id === query.planId);
    // The counts follow the search and the plan, not the open tab.
    const found = this.db.data.salons.filter(
      (salon) =>
        matches(query.search, salon.nameAr, salon.nameEn, salon.ownerName, salon.phoneNumber) &&
        (query.planId === undefined || salon.planNameEn === plan?.nameEn),
    );
    const counts = Object.fromEntries(
      Object.entries(SALON_COUNTS).map(([status, key]) => [key, found.filter((salon) => salon.status === Number(status)).length]),
    );
    const rows = found.filter((salon) => query.status === undefined || salon.status === query.status);
    return replyPage<SalonListItem>(rows, query, counts);
  }

  byId(id: number) {
    const salon = this.find(id);
    return salon ? reply<SalonDetails>({ ...salon }) : this.fail(404, 'Not found.', null, true);
  }

  approve(id: number) {
    return this.change(id, 'approve', (salon) => {
      salon.status = SalonStatus.Trial;
      salon.endsAt = new Date(Date.now() + TRIAL_DAYS * 86_400_000).toISOString();
    });
  }

  reject(id: number, reason: string) {
    if (!reason.trim() || reason.length > REJECT_REASON_MAX_LENGTH) {
      return this.fail(400, 'The reason is required.', { reason: 'The reason is required.' });
    }
    return this.change(id, 'reject', (salon) => {
      salon.status = SalonStatus.Rejected;
      salon.rejectionReason = reason;
    });
  }

  suspend(id: number) {
    return this.change(id, 'suspend', (salon) => (salon.status = SalonStatus.Suspended));
  }

  reactivate(id: number) {
    return this.change(id, 'reactivate', (salon) => (salon.status = salon.subscription ? SalonStatus.Active : SalonStatus.Trial));
  }

  grantFreeMonths(id: number, months: number) {
    if (!Number.isInteger(months) || months < FREE_MONTHS.min || months > FREE_MONTHS.max) {
      return this.fail(400, 'Months must be between 1 and 12.', { months: 'Months must be between 1 and 12.' });
    }
    return this.change(id, 'freeMonths', (salon) => {
      salon.endsAt = addMonths(salon.endsAt ?? new Date().toISOString(), months);
      if (salon.subscription) salon.subscription = { ...salon.subscription, freeMonths: salon.subscription.freeMonths + months };
      if (salon.status === SalonStatus.Grace) salon.status = SalonStatus.Active;
    });
  }

  private find(id: number): SalonDetails | undefined {
    return this.db.data.salons.find((salon) => salon.id === id);
  }

  private change(id: number, action: SalonAction, apply: (salon: SalonDetails) => void) {
    const salon = this.find(id);
    if (!salon) return this.fail(404, 'Not found.');
    if (!can(salon.status, action)) return this.fail(409, 'This salon is not in a state that allows this.');
    apply(salon);
    return reply(null);
  }
}
