import { PageQuery } from '@shared/core/list/list-service';

export interface ServicePricing {
  isPriced: boolean;
  durationMinutes: number | null;
  price: number | null;
  isActive: boolean;
}

/** GET /services?branchId → data[]: the service as that branch prices it. */
export interface ServiceListItem {
  id: number;
  nameAr: string;
  nameEn: string;
  pricing: ServicePricing;
}

export interface ServicesQuery extends PageQuery {
  branchId?: number;
  isActive?: boolean;
}

export interface ServiceBranchPricing extends ServicePricing {
  branchId: number;
  branchNameAr: string;
  branchNameEn: string;
}

export interface ServiceDetails {
  id: number;
  nameAr: string;
  nameEn: string;
  branches: ServiceBranchPricing[];
}

export interface ServiceBranchPayload {
  branchId: number;
  durationMinutes: number;
  price: number;
  isActive: boolean;
}

/** POST / PUT /services. Every branch the caller works with, exactly once. */
export interface ServicePayload {
  nameAr: string;
  nameEn: string;
  branches: ServiceBranchPayload[];
}

export interface CopyPricesPayload {
  sourceBranchId: number;
  targetBranchId: number;
}

/** An empty `serviceIds` means every priced service of the branch. */
export interface AdjustPricesPayload {
  branchId: number;
  percentage: number;
  serviceIds: number[];
}

export const NAME_MAX_LENGTH = 100;
export const DURATION = { min: 5, max: 480, step: 5 };
export const PRICE_MAX = 100_000;
export const PERCENTAGE = { min: -90, max: 500 };
export const MAX_PAGE_SIZE = 100;
