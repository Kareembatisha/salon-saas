import { PageQuery } from '@shared/core/list/list-service';

export enum DiscountType {
  Percent = 0,
  Fixed = 1,
}

export enum CouponStatus {
  Active = 0,
  Scheduled = 1,
  Ended = 2,
  LimitReached = 3,
  Stopped = 4,
}

/** POST / PUT /coupons. `allBranches` true ignores `branchIds`. */
export interface CouponPayload {
  code: string;
  nameAr: string;
  nameEn: string;
  discountType: DiscountType;
  discountValue: number;
  maxDiscountAmount: number | null;
  minOrderAmount: number | null;
  startDate: string;
  endDate: string | null;
  usageLimit: number | null;
  perCustomerLimit: number | null;
  firstBookingOnly: boolean;
  allBranches: boolean;
  branchIds: number[];
}

export interface CouponListItem extends Omit<CouponPayload, 'branchIds'> {
  id: number;
  usedCount: number;
  status: CouponStatus;
  stoppedAt: string | null;
}

export interface CouponDetails extends CouponListItem {
  branches: { id: number; nameAr: string; nameEn: string }[];
  remainingCount: number | null;
  totalDiscount: number;
  createdAt: string;
}

export interface CouponsQuery extends PageQuery {
  statuses?: CouponStatus[];
  branchId?: number;
}

export const CODE = { min: 3, max: 20 };
export const NAME_MAX_LENGTH = 100;
export const PERCENT = { min: 1, max: 99 };
export const AMOUNT_MAX = 100_000;
export const LIMIT_MAX = 100_000;
