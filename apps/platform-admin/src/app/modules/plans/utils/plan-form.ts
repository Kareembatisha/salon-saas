import { toLatinDigits } from '@shared/utils/digits';
import { PLAN_FEATURES, PlanFeature } from '../model/plan.model';

/** An empty box is no limit; anything but a whole number from 1 is a mistake. */
export function toLimit(text: string): number | null | undefined {
  const value = toLatinDigits(text).trim();
  if (!value) return null;
  return /^\d+$/.test(value) && Number(value) >= 1 ? Number(value) : undefined;
}

/** The line under a plan's name: what it opens, in a few words. */
export function featureSummary(plan: Record<PlanFeature, boolean>): 'none' | 'all' | PlanFeature[] {
  const on = PLAN_FEATURES.filter((feature) => plan[feature]);
  if (!on.length) return 'none';
  return on.length === PLAN_FEATURES.length ? 'all' : on;
}
