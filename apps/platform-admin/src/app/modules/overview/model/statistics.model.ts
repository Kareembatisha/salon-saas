import { SalonStatus } from '../../salons/model/salon.model';

export interface AtRiskSalon {
  id: number;
  nameAr: string;
  nameEn: string;
  status: SalonStatus;
  endsAt: string;
}

/** `GET /platform/statistics`. Months are `yyyy-MM`, oldest first. */
export interface Statistics {
  salonsByStatus: { status: SalonStatus; count: number }[];
  revenueByMonth: { month: string; amount: number }[];
  bookingsByMonth: { month: string; count: number }[];
  atRiskSalons: AtRiskSalon[];
}

export const STATISTICS_MONTHS = 6;
