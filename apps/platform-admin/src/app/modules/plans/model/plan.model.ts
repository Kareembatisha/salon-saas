import { PageQuery } from '@shared/core/list/list-service';

/** What a plan opens in the salon dashboard, beyond bookings and management. */
export const PLAN_FEATURES = ['offers', 'coupons', 'points', 'export', 'branchComparison'] as const;
export type PlanFeature = (typeof PLAN_FEATURES)[number];

export interface PlanPayload extends Record<PlanFeature, boolean> {
  nameAr: string;
  nameEn: string;
  monthlyPrice: number;
  yearlyPrice: number;
  /** Null: unlimited. */
  maxBranches: number | null;
  maxBarbers: number | null;
}

export interface Plan extends PlanPayload {
  id: number;
  isActive: boolean;
  salonsCount: number;
}

export type PlansQuery = PageQuery;

export const PLAN_NAME_MAX_LENGTH = 50;
