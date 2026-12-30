import { ItemName } from '../../bookings/model/booking.model';

export enum BarberNowStatus {
  InSession = 0,
  Available = 2,
  Off = 3,
}

export enum HourState {
  Past = 0,
  Current = 1,
  Upcoming = 2,
}

interface OverviewBooking {
  bookingId: number;
  bookingNumber: string;
  customerName: string;
  barberId: number;
  barberName: string;
  items: ItemName[];
  startAt: string;
}

export interface OverviewSession extends OverviewBooking {
  startedAt: string | null;
  expectedEndAt: string | null;
}

export interface OverviewNext extends OverviewBooking {
  totalPrice: number;
  isLate: boolean;
  /** The source of truth for the start button. */
  canStart: boolean;
}

export interface OverviewData {
  branch: { id: number; nameAr: string; nameEn: string };
  /** Today in salon time, as yyyy-MM-dd. */
  date: string;
  generatedAt: string;
  summary: {
    revenue: number;
    revenueLastWeek: number;
    lastWeekDate: string;
    /** Null when there was nothing last week. */
    revenueChangePercent: number | null;
    sessionsCount: number;
    doneCount: number;
    inSessionCount: number;
    leftCount: number;
    missedCount: number;
    weekMissedRate: number | null;
    /** Percentage points against last week; positive is worse. */
    weekMissedRateChange: number | null;
    averageRating: number | null;
    reviewsCount: number;
  };
  inSession: OverviewSession[];
  next: OverviewNext[];
  needsAction: {
    cardRefundIssues: { count: number; amount: number };
    lowRatings: { count: number; days: number };
  };
  chairs: { total: number; busy: number };
  barbers: {
    presentCount: number;
    totalCount: number;
    items: { barberId: number; fullName: string; status: BarberNowStatus }[];
  };
  hours: {
    /** Null, with no items, when the branch is closed today. */
    openTime: string | null;
    closeTime: string | null;
    items: { hour: number; count: number; state: HourState }[];
    peakHour: number | null;
    peakCount: number | null;
  };
}

/** `GET /overview/counters`: the sidebar badges. */
export interface OverviewCounters {
  todayBookingsCount: number;
  lowRatingsCount: number;
  cardRefundIssuesCount: number;
}
