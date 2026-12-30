import { PageQuery } from '@shared/core/list/list-service';

export enum SalonStatus {
  Pending = 0,
  Trial = 1,
  Active = 2,
  /** The subscription ran out; the salon still works for a week. */
  Grace = 3,
  Suspended = 4,
  Rejected = 5,
}

export enum BillingPeriod {
  Monthly = 0,
  Yearly = 1,
}

export interface SalonListItem {
  id: number;
  nameAr: string;
  nameEn: string;
  slug: string;
  ownerName: string;
  countryCode: string;
  phoneNumber: string;
  planNameAr: string | null;
  planNameEn: string | null;
  status: SalonStatus;
  createdAt: string;
  /** End of the trial or of the paid period; null before approval. */
  endsAt: string | null;
}

/** What a salon has to add before it shows up in the customers' app. */
export interface SalonSetup {
  branch: boolean;
  workingHours: boolean;
  barbers: boolean;
  services: boolean;
  paymentLink: boolean;
}

export interface SalonUsage {
  branches: number;
  /** Null: unlimited, or no plan yet. */
  maxBranches: number | null;
  barbers: number;
  maxBarbers: number | null;
}

export interface SalonSubscription {
  period: BillingPeriod;
  price: number;
  startedAt: string;
  freeMonths: number;
}

export interface SalonDetails extends SalonListItem {
  email: string | null;
  publicUrl: string;
  rejectionReason: string | null;
  setup: SalonSetup;
  usage: SalonUsage;
  subscription: SalonSubscription | null;
}

export interface SalonsQuery extends PageQuery {
  status?: SalonStatus;
  planId?: number;
}

export const REJECT_REASON_MAX_LENGTH = 500;
export const FREE_MONTHS = { min: 1, max: 12 } as const;
