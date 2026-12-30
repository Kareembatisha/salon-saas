import { Injectable, inject } from '@angular/core';
import { delay, of } from 'rxjs';
import { cairoToday, fromIsoDay, toIsoDay } from '@shared/utils/date';
import { MockDb } from '../../../mock/db';
import { MOCK_DELAY_MS, reply } from '@shared/mock/mock-responses';
import { ReportData, ReportExportQuery, ReportPeriod, ReportQuery, RevenueGranularity } from '../model/report.model';
import { ReportRepository } from './report.repository';

const PEAK_HOURS = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22];
const PATTERN = [8, 10, 6, 12, 14, 16, 10, 8, 12, 14, 18, 16, 12, 20];
const DAYS_OF = { [ReportPeriod.Today]: 1, [ReportPeriod.Last7Days]: 7, [ReportPeriod.Last30Days]: 30 } as Record<ReportPeriod, number>;
/** Longer periods are drawn month by month. */
const MONTHLY_AFTER_DAYS = 62;

const shift = (day: string, days: number, years = 0) => {
  const date = fromIsoDay(day)!;
  date.setFullYear(date.getFullYear() + years, date.getMonth(), date.getDate() + days);
  return toIsoDay(date)!;
};
const daysBetween = (from: string, to: string) => Math.round((fromIsoDay(to)!.getTime() - fromIsoDay(from)!.getTime()) / 86_400_000) + 1;

function spanOf(query: ReportQuery) {
  const thisYear = query.period === ReportPeriod.ThisYear;
  const to = query.to ?? cairoToday();
  const from = query.from ?? (thisYear ? `${to.slice(0, 4)}-01-01` : shift(to, 1 - DAYS_OF[query.period]));
  const length = daysBetween(from, to);
  return thisYear
    ? { from, to, previousFrom: shift(from, 0, -1), previousTo: shift(to, 0, -1) }
    : { from, to, previousFrom: shift(from, -length), previousTo: shift(from, -1) };
}

function barsOf(from: string, to: string): ReportData['revenue'] {
  const days = daysBetween(from, to);
  if (days > MONTHLY_AFTER_DAYS) {
    const months = [...new Set(Array.from({ length: days }, (_, i) => shift(from, i).slice(0, 7)))];
    return {
      granularity: RevenueGranularity.Monthly,
      bars: months.map((month, i) => ({ date: `${month}-01`, revenue: PATTERN[i % PATTERN.length] * 2500, isClosed: false })),
    };
  }
  return {
    granularity: RevenueGranularity.Daily,
    bars: Array.from({ length: days }, (_, i) => {
      const date = shift(from, i);
      const isClosed = fromIsoDay(date)!.getDay() === 5;
      return { date, revenue: isClosed ? 0 : PATTERN[i % PATTERN.length] * 200, isClosed };
    }),
  };
}

@Injectable({ providedIn: 'root' })
export class ReportMockRepository implements ReportRepository {
  private readonly db = inject(MockDb);

  get(query: ReportQuery) {
    const branches = this.db.branches.filter((b) => query.branchId === undefined || b.id === query.branchId);
    const rows = branches.map((b) => ({
      branchId: b.id,
      nameAr: b.nameAr,
      nameEn: b.nameEn,
      revenue: [24100, 17300, 6800][b.id - 1] ?? 0,
      bookingsCount: [205, 150, 57][b.id - 1] ?? 0,
      missedRate: [4, 6, 7][b.id - 1] ?? null,
      averageRating: [4.7, 4.5, 4.4][b.id - 1] ?? null,
    }));
    const revenue = rows.reduce((sum, r) => sum + r.revenue, 0);
    const bookingsCount = rows.reduce((sum, r) => sum + r.bookingsCount, 0);
    const period = spanOf(query);
    return reply<ReportData>({
      period,
      summary: {
        revenue,
        revenueChangePercent: 8,
        bookingsCount,
        completedCount: Math.round(bookingsCount * 0.87),
        cancelledCount: Math.round(bookingsCount * 0.08),
        missedRate: 5,
        missedRateChange: -1,
        penaltiesTotal: 540,
        pointsUsed: 1200,
        pointsDiscount: 120,
        customersPointsBalance: 8400,
        averageRating: 4.6,
        reviewsCount: 180,
      },
      revenue: barsOf(period.from, period.to),
      paymentMethods: [
        { method: 0, revenue: revenue * 0.6, percent: 60, bookingsCount: 245 },
        { method: 1, revenue: revenue * 0.15, percent: 15, bookingsCount: 60 },
        { method: 3, revenue: revenue * 0.25, percent: 25, bookingsCount: 100 },
      ],
      sources: [
        { source: 0, revenue: revenue * 0.75, percent: 75, bookingsCount: 305 },
        { source: 1, revenue: revenue * 0.18, percent: 18, bookingsCount: 70 },
        { source: 2, revenue: revenue * 0.07, percent: 7, bookingsCount: 30 },
      ],
      mostBooked: this.db.services.slice(0, 3).map((s, i) => ({ id: s.id, itemType: 0, nameAr: s.nameAr, nameEn: s.nameEn, count: 210 - i * 60 })),
      peakHours: {
        hours: PEAK_HOURS,
        days: [6, 0, 1, 2, 3, 4, 5].map((dayOfWeek) => ({
          dayOfWeek,
          counts: PEAK_HOURS.map((hour) => (dayOfWeek === 5 ? 0 : Math.max(0, 9 - Math.abs(20 - hour)) + (dayOfWeek === 4 ? 3 : 0))),
        })),
        maxCount: 12,
        busiestDay: 4,
        peakFromHour: 19,
        peakToHour: 21,
      },
      branches: rows,
    });
  }

  barbers(query: ReportQuery) {
    return reply(
      this.db.barbers
        .filter((b) => query.branchId === undefined || b.branchId === query.branchId)
        .map((b, i) => ({
          barberId: b.id,
          fullName: b.fullName,
          isActive: b.isActive,
          completedSessions: Math.max(8, 124 - i * 13),
          revenue: Math.max(1200, 16800 - i * 1900),
          averageRating: [4.8, 4.7, 4.6][i % 3],
          reviewsCount: Math.max(4, 96 - i * 13),
          noShows: i % 4,
        })),
    );
  }

  export(_query: ReportExportQuery) {
    return of(new Blob(['mock report'], { type: 'text/plain' })).pipe(delay(MOCK_DELAY_MS));
  }
}
