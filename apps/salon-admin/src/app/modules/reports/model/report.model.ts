export enum ReportPeriod {
  Today = 0,
  Last7Days = 1,
  Last30Days = 2,
  ThisYear = 3,
  Custom = 4,
}

export enum ExportFormat {
  Excel = 0,
  Pdf = 1,
}

/** `revenue.granularity`. */
export enum RevenueGranularity {
  Daily = 0,
  /** Long periods: a bar's `date` is the 1st of its month. */
  Monthly = 1,
}

export interface ReportQuery {
  branchId?: number;
  period: ReportPeriod;
  from?: string;
  to?: string;
}

export interface ReportExportQuery extends ReportQuery {
  format: ExportFormat;
  barberBranchId?: number;
}

interface Named {
  nameAr: string;
  nameEn: string;
}

export interface PeakHours {
  /** Columns in working order; an overnight branch continues past midnight. */
  hours: number[];
  days: { dayOfWeek: number; counts: number[] }[];
  maxCount: number;
  busiestDay: number | null;
  peakFromHour: number | null;
  peakToHour: number | null;
}

export interface ReportData {
  /** The days covered, and the earlier days the changes compare with. */
  period: { from: string; to: string; previousFrom: string; previousTo: string };
  summary: {
    revenue: number;
    revenueChangePercent: number | null;
    bookingsCount: number;
    completedCount: number;
    cancelledCount: number;
    missedRate: number | null;
    missedRateChange: number | null;
    penaltiesTotal: number;
    pointsUsed: number;
    pointsDiscount: number;
    /** Salon-wide, so null for someone limited to some branches. */
    customersPointsBalance: number | null;
    averageRating: number | null;
    reviewsCount: number;
  };
  revenue: { granularity: RevenueGranularity; bars: { date: string; revenue: number; isClosed: boolean }[] };
  paymentMethods: { method: number; revenue: number; percent: number; bookingsCount: number }[];
  /** Where the bookings were made: app, salon, phone, in that order. */
  sources: { source: number; revenue: number; percent: number; bookingsCount: number }[];
  mostBooked: (Named & { id: number; itemType: number; count: number })[];
  peakHours: PeakHours;
  branches: (Named & { branchId: number; revenue: number; bookingsCount: number; missedRate: number | null; averageRating: number | null })[];
}

export interface BarberReportRow {
  barberId: number;
  fullName: string;
  /** False for a suspended barber. */
  isActive: boolean;
  completedSessions: number;
  revenue: number;
  averageRating: number | null;
  reviewsCount: number;
  noShows: number;
}

export const MAX_CUSTOM_DAYS = 366;
