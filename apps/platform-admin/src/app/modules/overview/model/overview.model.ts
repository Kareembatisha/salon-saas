import { JoinRequest } from '../../requests/model/request.model';
import { SalonSetup } from '../../salons/model/salon.model';

/** Why an active salon needs following up; one reason each. */
export enum SalonIssue {
  NeverSignedIn = 0,
  SetupIncomplete = 1,
  /** No booking for 7 days. */
  Quiet = 2,
}

interface NamedSalon {
  id: number;
  nameAr: string;
  nameEn: string;
}

export interface SalonToFollow extends NamedSalon {
  phone: string | null;
  issue: SalonIssue;
  setup: SalonSetup;
  lastBookingAt: string | null;
  createdAt: string;
}

/** The whole home page in one answer. There is no money in it. */
export interface Overview {
  salons: { activeCount: number; suspendedCount: number; newThisMonthCount: number; usingSystemCount: number };
  /** `fromSalon` and `fromPhone` were entered by the staff; the rest came from the app. */
  bookings: { last7Days: number; previous7Days: number; fromSalon: number; fromPhone: number };
  customers: { totalCount: number; newLast7Days: number };
  needsAttention: {
    newRequestsCount: number;
    contactedRequestsCount: number;
    newSupportMessagesCount: number;
    salons: SalonToFollow[];
  };
  /** 14 days, oldest first; the last is today and still counting. */
  dailyBookings: { date: string; count: number }[];
  topSalons: (NamedSalon & { bookingsLast7Days: number })[];
  latestRequests: JoinRequest[];
}
