import { Injectable, inject } from '@angular/core';
import { MockDb } from '../../../mock/db';
import { reply } from '@shared/mock/mock-responses';
import { BookingStatus } from '../../bookings/model/booking.model';
import { BarberNowStatus, HourState, OverviewCounters, OverviewData } from '../model/overview.model';
import { OverviewRepository } from './overview.repository';

/** Stands in for the attendance sheet. */
const OFF_TODAY = new Set([6]);
const MINUTE = 60_000;

const dayKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

@Injectable({ providedIn: 'root' })
export class OverviewMockRepository implements OverviewRepository {
  private readonly db = inject(MockDb);

  get(branchId: number) {
    const now = new Date();
    const today = this.db.bookings.filter(
      (b) => b.branchId === branchId && b.status !== BookingStatus.Cancelled && new Date(b.startAt).toDateString() === now.toDateString(),
    );
    const view = (b: (typeof today)[number]) => {
      const row = this.db.bookingRow(b);
      return {
        bookingId: b.id,
        bookingNumber: b.bookingNumber,
        customerName: row.customer.fullName,
        barberId: b.barberId,
        barberName: row.barber.fullName,
        items: row.items,
        startAt: b.startAt,
      };
    };
    const after = (iso: string, minutes: number) => new Date(Date.parse(iso) + minutes * MINUTE).toISOString();
    const inSession = today
      .filter((b) => b.isInProgress)
      .map((b) => ({
        ...view(b),
        startedAt: b.startAt,
        expectedEndAt: after(b.startAt, this.db.bundle(b.branchId, b.serviceIds).durationMinutes),
      }));
    const next = today
      .filter((b) => !b.isInProgress && b.status === BookingStatus.Confirmed && Date.parse(b.startAt) <= now.getTime() + 60 * MINUTE)
      .sort((a, b) => a.startAt.localeCompare(b.startAt))
      .map((b) => ({
        ...view(b),
        totalPrice: this.db.bookingRow(b).payment.totalPrice,
        isLate: Date.parse(b.startAt) < now.getTime(),
        canStart: Date.parse(b.startAt) <= now.getTime() + 15 * MINUTE && !inSession.some((s) => s.barberId === b.barberId),
      }));

    const branch = this.db.branch(branchId)!;
    const refunds = this.db.refunds.filter((r) => r.branchId === branchId);
    const chairs = this.db.chairs.filter((c) => c.branchId === branchId && c.isActive).length;
    const barbers = this.db.barbers.filter((b) => b.branchId === branchId && b.isActive);
    const count = (status: BookingStatus) => today.filter((b) => b.status === status).length;
    const done = count(BookingStatus.Completed);
    const missed = count(BookingStatus.NoShow);
    // A visit to be paid at the salon counts only once its money is recorded.
    const revenue = today.reduce((sum, b) => {
      const { totalPrice, isPaid } = this.db.bookingRow(b).payment;
      return sum + (isPaid ? totalPrice : 0);
    }, 0);
    const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * MINUTE);
    const revenueLastWeek = Math.round(revenue / 1.12);

    return reply<OverviewData>({
      branch: { id: branch.id, nameAr: branch.nameAr, nameEn: branch.nameEn },
      date: dayKey(now),
      generatedAt: now.toISOString(),
      summary: {
        revenue,
        revenueLastWeek,
        lastWeekDate: dayKey(lastWeek),
        revenueChangePercent: revenueLastWeek ? Math.round(((revenue - revenueLastWeek) / revenueLastWeek) * 100) : null,
        sessionsCount: today.length,
        doneCount: done,
        inSessionCount: inSession.length,
        leftCount: today.length - done - missed - inSession.length,
        missedCount: missed,
        weekMissedRate: 8,
        weekMissedRateChange: -2,
        averageRating: 4.7,
        reviewsCount: this.db.reviews.length,
      },
      inSession,
      next,
      needsAction: {
        cardRefundIssues: { count: refunds.length, amount: refunds.reduce((sum, r) => sum + r.amount, 0) },
        lowRatings: { count: this.db.reviews.filter((r) => r.branchId === branchId && (r.barberRating <= 2 || r.branchRating <= 2) && !r.isHidden).length, days: 7 },
      },
      chairs: { total: chairs, busy: Math.min(chairs, inSession.length) },
      barbers: {
        presentCount: barbers.filter((b) => !OFF_TODAY.has(b.id)).length,
        totalCount: barbers.length,
        items: barbers.map((b) => ({
          barberId: b.id,
          fullName: b.fullName,
          status: inSession.some((s) => s.barberId === b.id)
            ? BarberNowStatus.InSession
            : OFF_TODAY.has(b.id)
              ? BarberNowStatus.Off
              : BarberNowStatus.Available,
        })),
      },
      hours: this.hours(branchId, now, today.map((b) => new Date(b.startAt).getHours())),
    });
  }

  counters(branchId?: number) {
    const inBranch = <T extends { branchId: number }>(rows: T[]) => (branchId === undefined ? rows : rows.filter((row) => row.branchId === branchId));
    const today = new Date().toDateString();
    const weekAgo = Date.now() - 7 * 24 * 60 * MINUTE;
    return reply<OverviewCounters>({
      todayBookingsCount: inBranch(this.db.bookings).filter((b) => b.status !== BookingStatus.Cancelled && new Date(b.startAt).toDateString() === today).length,
      lowRatingsCount: inBranch(this.db.reviews).filter((r) => (r.barberRating <= 2 || r.branchRating <= 2) && !r.isHidden).length,
      cardRefundIssuesCount: inBranch(this.db.refunds).length,
    });
  }

  private hours(branchId: number, now: Date, booked: number[]): OverviewData['hours'] {
    const day = this.db.branch(branchId)!.workingHours.find((h) => h.dayOfWeek === now.getDay());
    if (!day?.isOpen || !day.openTime || !day.closeTime) {
      return { openTime: null, closeTime: null, items: [], peakHour: null, peakCount: null };
    }
    const open = Number(day.openTime.slice(0, 2));
    // Midnight closes the day, it does not open it.
    const close = Number(day.closeTime.slice(0, 2)) || 24;
    const items = Array.from({ length: close - open }, (_, i) => {
      const hour = open + i;
      const state = hour < now.getHours() ? HourState.Past : hour === now.getHours() ? HourState.Current : HourState.Upcoming;
      return { hour, count: booked.filter((h) => h === hour).length, state };
    });
    const peak = items.reduce((best, item) => (item.count > best.count ? item : best), items[0]);
    return {
      openTime: day.openTime,
      closeTime: day.closeTime,
      items,
      peakHour: peak.count ? peak.hour : null,
      peakCount: peak.count || null,
    };
  }
}
