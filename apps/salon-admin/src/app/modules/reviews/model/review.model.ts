import { PageQuery } from '@shared/core/list/list-service';

export enum ReviewTab {
  All = 0,
  Visible = 1,
  Hidden = 2,
  Reported = 3,
}

export enum ReportReason {
  Offensive = 0,
  Spam = 1,
  Other = 2,
}

export interface ReviewReport {
  id: number;
  customerName: string;
  reason: ReportReason;
  note: string | null;
  createdAt: string;
  resolvedAt: string | null;
  resolvedByName: string | null;
}

export interface Review {
  id: number;
  bookingId: number;
  bookingNumber: string;
  customerId: number;
  customerName: string;
  barberName: string;
  branchId: number;
  branchNameAr: string;
  branchNameEn: string;
  barberRating: number;
  branchRating: number;
  /** What was booked: services, packages or offers. */
  items: { nameAr: string; nameEn: string }[];
  /** The barber or the branch got 2 stars or fewer. */
  isLowRating: boolean;
  comment: string | null;
  createdAt: string;
  isHidden: boolean;
  /** The three below are filled only while the review is hidden. */
  hiddenAt: string | null;
  hiddenByName: string | null;
  /** Internal; the customer never sees it. */
  hideNote: string | null;
  openReportsCount: number;
  reports: ReviewReport[];
}

export interface ReviewsQuery extends PageQuery {
  tab: ReviewTab;
  branchId?: number;
  barberId?: number;
  stars?: number;
  lowRatingOnly?: boolean;
}

export const NOTE_MAX_LENGTH = 500;
