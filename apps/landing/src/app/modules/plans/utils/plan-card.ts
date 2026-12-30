import { PLAN_FEATURES, PublicPlan } from '../model/public-plan.model';

export function planAudience(plan: PublicPlan): string {
  if (plan.maxBranches === 1) return 'لمحل بفرع واحد';
  return plan.maxBranches === null ? 'لسلسلة محلات' : 'للمحلات اللي بتكبر';
}

/** The bullet points of a plan, saying only what it adds over the plan below it. */
export function planLines(plan: PublicPlan, previous: PublicPlan | undefined): string[] {
  const lines = [branchesLine(plan.maxBranches), barbersLine(plan.maxBarbers)];
  if (!previous) lines.push('الحجز أونلاين ومن اللوحة', 'التقييمات ورسايل الزباين');

  const added = (feature: (typeof PLAN_FEATURES)[number]) => plan[feature] && !previous?.[feature];
  if (added('offers') || added('coupons') || added('points')) lines.push('العروض والكوبونات والنقاط');
  if (added('export')) lines.push('تصدير التقارير PDF وExcel');
  if (added('branchComparison')) lines.push('مقارنة الفروع ببعض');
  if (previous && PLAN_FEATURES.some((feature) => previous[feature])) lines.push(`كل مميزات ${previous.nameAr}`);
  return lines;
}

function branchesLine(max: number | null): string {
  if (max === null) return 'فروع بلا حد';
  if (max === 1) return 'فرع واحد';
  return max === 2 ? 'لحد فرعين' : `لحد ${max} ${max <= 10 ? 'فروع' : 'فرع'}`;
}

function barbersLine(max: number | null): string {
  if (max === null) return 'حلاقين بلا حد';
  if (max === 1) return 'حلاق واحد';
  return max === 2 ? 'لحد حلاقين اتنين' : `لحد ${max} ${max <= 10 ? 'حلاقين' : 'حلاق'}`;
}
