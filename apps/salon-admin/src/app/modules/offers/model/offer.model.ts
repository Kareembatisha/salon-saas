import { PageQuery } from '@shared/core/list/list-service';
import { NamedService } from '../../packages/model/package.model';

export enum OfferStatus {
  Active = 0,
  Scheduled = 1,
  Ended = 2,
  LimitReached = 3,
  Stopped = 4,
}

export interface OfferListItem {
  id: number;
  branchId: number;
  nameAr: string;
  nameEn: string;
  imageUrl: string | null;
  price: number;
  originalPrice: number;
  savingPercent: number;
  /** `yyyy-MM-dd`. */
  startDate: string;
  endDate: string | null;
  maxBookings: number | null;
  bookingsCount: number;
  status: OfferStatus;
  stoppedAt: string | null;
  services: NamedService[];
}

export interface OffersQuery extends PageQuery {
  branchId?: number;
  statuses?: OfferStatus[];
}

/** Sent as multipart. `branchId` only on create, `removeImage` only on edit. */
export interface OfferPayload {
  branchId?: number;
  nameAr: string;
  nameEn: string;
  serviceIds: number[];
  price: number;
  startDate: string;
  endDate: string | null;
  maxBookings: number | null;
  image: File | null;
  removeImage?: boolean;
}

export const NAME_MAX_LENGTH = 100;
export const PRICE_MAX = 100_000;
export const BOOKINGS_MAX = 100_000;
export const IMAGE_MAX_MB = 5;
