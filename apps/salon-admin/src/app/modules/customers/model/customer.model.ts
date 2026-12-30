import { PageQuery } from '@shared/core/list/list-service';
import { BookingStatus, ItemName } from '../../bookings/model/booking.model';

export enum CustomerTab {
  All = 0,
  VisitedThisMonth = 1,
  HasMissedBookings = 2,
  NotBackIn60Days = 3,
}

export interface CustomerListItem {
  id: number;
  fullName: string;
  countryCode: string;
  /** Already starts with the country code: dial it as it is. */
  phoneNumber: string;
  visitsCount: number;
  lastVisitDate: string | null;
  missedCount: number;
}

export interface CustomerDetails {
  id: number;
  fullName: string;
  countryCode: string;
  /** Already starts with the country code: dial it as it is. */
  phoneNumber: string;
  email: string;
  imageUrl: string | null;
  createdAt: string;
  visitsCount: number;
  missedCount: number;
  lastMissedDate: string | null;
  bookingsCount: number;
  pointsBalance: number;
  latestBookings: {
    id: number;
    bookingNumber: string;
    startAt: string;
    items: ItemName[];
    barber: { fullName: string };
    branch: { id: number; nameAr: string; nameEn: string };
    /** The stars the customer gave the barber, when the visit was rated. */
    rating: number | null;
    status: BookingStatus;
    isInProgress: boolean;
    totalPrice: number;
  }[];
}

export enum PointsEntryType {
  Earned = 0,
  Redeemed = 1,
  Returned = 2,
  Expired = 3,
}

export interface PointsEntry {
  id: number;
  type: PointsEntryType;
  points: number;
  bookingId: number | null;
  bookingNumber: string | null;
  /** When these points run out; null when they never do. */
  expiresAt: string | null;
  createdAt: string;
}

export interface CustomersQuery extends PageQuery {
  tab?: CustomerTab;
  branchId?: number;
}
