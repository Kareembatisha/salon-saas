import { Injectable, inject } from '@angular/core';
import { reply } from '@shared/mock/mock-responses';
import { PlatformDb } from '../../../mock/platform-db';
import { SalonStatus } from '../../salons/model/salon.model';
import { daysBetween } from '../../salons/utils/days';
import { Statistics } from '../model/statistics.model';
import { StatisticsRepository } from './statistics.repository';

const MONTHS = ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'];
const REVENUE = [6900, 7800, 8650, 10100, 11480, 12400];
const BOOKINGS = [610, 720, 840, 980, 1146, 1284];

/** Behaves like `GET /platform/statistics`. */
@Injectable({ providedIn: 'root' })
export class StatisticsMockRepository implements StatisticsRepository {
  private readonly db = inject(PlatformDb);

  get(months: number) {
    const salons = this.db.data.salons;
    const statuses = [...new Set(salons.map((salon) => salon.status))];
    const last = <T>(values: T[]) => values.slice(-months);
    return reply<Statistics>({
      salonsByStatus: statuses.map((status) => ({ status, count: salons.filter((salon) => salon.status === status).length })),
      revenueByMonth: last(MONTHS.map((month, i) => ({ month, amount: REVENUE[i] }))),
      bookingsByMonth: last(MONTHS.map((month, i) => ({ month, count: BOOKINGS[i] }))),
      atRiskSalons: salons
        .filter((salon) => salon.status === SalonStatus.Grace || (salon.status === SalonStatus.Trial && daysBetween(new Date(), salon.endsAt!) <= 7))
        .map(({ id, nameAr, nameEn, status, endsAt }) => ({ id, nameAr, nameEn, status, endsAt: endsAt! })),
    });
  }
}
