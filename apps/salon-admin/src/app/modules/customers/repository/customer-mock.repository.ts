import { Injectable, inject } from '@angular/core';
import { cairoToday } from '@shared/utils/date';
import { MockDb } from '../../../mock/db';
import { matches, mockFailure, reply, replyPage } from '@shared/mock/mock-responses';
import { BookingStatus } from '../../bookings/model/booking.model';
import { CustomerTab, CustomersQuery, PointsEntryType } from '../model/customer.model';
import { CustomerRepository } from './customer.repository';

const DAY_MS = 86_400_000;

@Injectable({ providedIn: 'root' })
export class CustomerMockRepository implements CustomerRepository {
  private readonly db = inject(MockDb);
  private readonly fail = mockFailure();

  list(query: CustomersQuery) {
    const rows = this.db.customers
      // With a branch, only the customers who booked there.
      .filter((c) => query.branchId === undefined || this.db.bookings.some((b) => b.customerId === c.id && b.branchId === query.branchId))
      .map((c) => ({ ...c, ...this.stats(c.id, query.branchId) }));
    const inTab = (tab: CustomerTab) =>
      rows.filter((c) => {
        if (tab === CustomerTab.HasMissedBookings) return c.missedCount > 0;
        if (tab === CustomerTab.VisitedThisMonth) return c.lastVisitDate?.slice(0, 7) === cairoToday().slice(0, 7);
        if (tab === CustomerTab.NotBackIn60Days) return !!c.lastVisitDate && Date.now() - Date.parse(c.lastVisitDate) > 60 * DAY_MS;
        return true;
      });
    return replyPage(inTab(query.tab ?? CustomerTab.All), query, {
      allCount: rows.length,
      visitedThisMonthCount: inTab(CustomerTab.VisitedThisMonth).length,
      hasMissedBookingsCount: inTab(CustomerTab.HasMissedBookings).length,
      notBackIn60DaysCount: inTab(CustomerTab.NotBackIn60Days).length,
    });
  }

  byId(id: number) {
    const customer = this.db.customer(id);
    if (!customer) return this.fail(404, 'Customer not found', null, true);
    const bookings = this.db.bookings.filter((b) => b.customerId === id).sort((a, b) => b.startAt.localeCompare(a.startAt));
    const missed = bookings.find((b) => b.status === BookingStatus.NoShow);
    return reply({
      ...customer,
      ...this.stats(id),
      email: `customer${id}@example.com`,
      imageUrl: null,
      lastMissedDate: missed?.startAt ?? null,
      bookingsCount: bookings.length,
      pointsBalance: 120,
      latestBookings: bookings.slice(0, 5).map((b) => {
        const row = this.db.bookingRow(b);
        const branch = this.db.branch(b.branchId)!;
        const rating = this.db.reviews.find((review) => review.bookingId === b.id)?.barberRating ?? null;
        return { ...row, totalPrice: row.payment.totalPrice, branch: { id: branch.id, nameAr: branch.nameAr, nameEn: branch.nameEn }, rating };
      }),
    });
  }

  points(id: number, pageNumber: number) {
    const rows = this.db.bookings
      .filter((b) => b.customerId === id && b.status === BookingStatus.Completed)
      .sort((a, b) => b.startAt.localeCompare(a.startAt))
      .map((b) => ({
        id: b.id,
        type: PointsEntryType.Earned,
        points: 10,
        bookingId: b.id,
        bookingNumber: b.bookingNumber,
        expiresAt: new Date(Date.parse(b.startAt) + 180 * DAY_MS).toISOString(),
        createdAt: b.startAt,
      }));
    return replyPage(rows, { pageNumber, pageSize: 20 });
  }

  private stats(customerId: number, branchId?: number) {
    const bookings = this.db.bookings.filter((b) => b.customerId === customerId && (branchId === undefined || b.branchId === branchId));
    const visits = bookings.filter((b) => b.status === BookingStatus.Completed);
    return {
      visitsCount: visits.length,
      missedCount: bookings.filter((b) => b.status === BookingStatus.NoShow).length,
      lastVisitDate: visits.map((b) => b.startAt).sort().at(-1) ?? null,
    };
  }
}
