/** What a plan opens beyond bookings and management. Same names as the platform's plan. */
export const PLAN_FEATURES = ['offers', 'coupons', 'points', 'export', 'branchComparison'] as const;
export type PlanFeature = (typeof PLAN_FEATURES)[number];

/** A plan as anyone may see it: active ones only, cheapest first. */
export interface PublicPlan extends Record<PlanFeature, boolean> {
  id: number;
  nameAr: string;
  monthlyPrice: number;
  yearlyPrice: number;
  /** Null: unlimited. */
  maxBranches: number | null;
  maxBarbers: number | null;
}

export type BillingPeriod = 'month' | 'year';
