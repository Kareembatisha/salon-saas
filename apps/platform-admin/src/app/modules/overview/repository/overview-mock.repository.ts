import { Injectable, inject } from '@angular/core';
import { map, switchMap } from 'rxjs';
import { reply } from '@shared/mock/mock-responses';
import { MessageStatus } from '@shared/modules/support/model/support-message.model';
import { SUPPORT_MESSAGES_REPOSITORY } from '@shared/modules/support/repository/support-messages.repository';
import { cairoToday } from '@shared/utils/date';
import { PlatformDb } from '../../../mock/platform-db';
import { RequestStatus } from '../../requests/model/request.model';
import { SalonDetails, SalonStatus } from '../../salons/model/salon.model';
import { SETUP_STEPS } from '../../salons/utils/salon';
import { SalonIssue, SalonToFollow } from '../model/overview.model';
import { OverviewRepository } from './overview.repository';

const DAY_MS = 86_400_000;
const DAILY = [6, 9, 7, 8, 5, 10, 6, 8, 11, 7, 9, 12, 10, 4];

function issueOf(salon: SalonDetails, now: number): SalonIssue | null {
  const age = now - Date.parse(`${salon.createdAt}Z`);
  if (!salon.owner.hasSignedIn) return SalonIssue.NeverSignedIn;
  if (SETUP_STEPS.some((step) => !salon.setup[step])) return SalonIssue.SetupIncomplete;
  return salon.bookingsLast7Days === 0 && age > 7 * DAY_MS ? SalonIssue.Quiet : null;
}

/** Behaves like the overview endpoint, counted from the same data the other mocks change. */
@Injectable({ providedIn: 'root' })
export class OverviewMockRepository implements OverviewRepository {
  private readonly db = inject(PlatformDb);
  private readonly messages = inject(SUPPORT_MESSAGES_REPOSITORY);

  get() {
    return this.messages.messages({ status: MessageStatus.New, pageNumber: 1, pageSize: 1 }).pipe(
      map(({ meta }) => Number(meta?.additionalData?.['newCount'] ?? 0)),
      switchMap((newMessages) => this.count(newMessages)),
    );
  }

  private count(newMessages: number) {
    const { salons, requests } = this.db.data;
    const now = Date.now();
    const active = salons.filter((salon) => salon.status === SalonStatus.Active);
    const newest = [...requests].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const requestCount = (status: RequestStatus) => requests.filter((row) => row.status === status).length;

    const follow: SalonToFollow[] = active
      .flatMap((salon) => {
        const issue = issueOf(salon, now);
        if (issue === null) return [];
        const { id, nameAr, nameEn, phone, setup, lastBookingAt, createdAt } = salon;
        return [{ id, nameAr, nameEn, phone, issue, setup: { ...setup }, lastBookingAt, createdAt }];
      })
      .sort((a, b) => a.issue - b.issue || a.createdAt.localeCompare(b.createdAt));

    const dailyBookings = DAILY.map((count, index) => ({ date: cairoToday(new Date(now - (DAILY.length - 1 - index) * DAY_MS)), count }));
    const week = (from: number) => DAILY.slice(from, from + 7).reduce((sum, count) => sum + count, 0);

    return reply({
      salons: {
        activeCount: active.length,
        suspendedCount: salons.length - active.length,
        newThisMonthCount: salons.filter((salon) => salon.createdAt.slice(0, 7) === cairoToday().slice(0, 7)).length,
        usingSystemCount: active.filter((salon) => salon.bookingsLast7Days > 0).length,
      },
      bookings: { last7Days: week(7), previous7Days: week(0), fromSalon: 28, fromPhone: 15 },
      customers: { totalCount: 240, newLast7Days: 18 },
      needsAttention: {
        newRequestsCount: requestCount(RequestStatus.New),
        contactedRequestsCount: requestCount(RequestStatus.Contacted),
        newSupportMessagesCount: newMessages,
        salons: follow,
      },
      dailyBookings,
      topSalons: active
        .filter((salon) => salon.bookingsLast7Days > 0)
        .sort((a, b) => b.bookingsLast7Days - a.bookingsLast7Days)
        .slice(0, 5)
        .map(({ id, nameAr, nameEn, bookingsLast7Days }) => ({ id, nameAr, nameEn, bookingsLast7Days })),
      latestRequests: newest.filter((row) => row.status === RequestStatus.New).slice(0, 5).map((row) => ({ ...row })),
    });
  }
}
