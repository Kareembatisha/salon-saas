import { PageQuery } from '@shared/core/list/list-service';

export enum SalonStatus {
  Active = 1,
  /** Out of the customers' app and takes no new bookings; nothing is deleted. */
  Suspended = 2,
}

export interface SalonListItem {
  id: number;
  nameAr: string;
  nameEn: string;
  /** Null for a salon created from the server's settings. */
  phone: string | null;
  status: SalonStatus;
  bookingsLast7Days: number;
  lastBookingAt: string | null;
  createdAt: string;
}

/** What the salon has so far; it is its setup checklist. */
export interface SalonSetup {
  hasBranch: boolean;
  hasChair: boolean;
  hasBarber: boolean;
  hasService: boolean;
}

export interface SalonOwner {
  fullName: string;
  email: string;
  /** False: the email can still be corrected. */
  hasSignedIn: boolean;
}

export interface SalonDetails extends SalonListItem {
  slug: string;
  owner: SalonOwner;
  setup: SalonSetup;
}

export interface SalonUpdate {
  nameAr: string;
  nameEn: string;
  phone: string;
  ownerName: string;
  ownerEmail: string;
}

export interface SalonCreate extends SalonUpdate {
  /** The join request it comes from, which becomes «joined»; null when added by hand. */
  requestId: number | null;
  /** The public link; it cannot be changed later. */
  slug: string;
}

export interface SalonsQuery extends PageQuery {
  status?: SalonStatus;
}

export const NAME_MAX_LENGTH = 100;
export const SLUG_MAX_LENGTH = 60;
