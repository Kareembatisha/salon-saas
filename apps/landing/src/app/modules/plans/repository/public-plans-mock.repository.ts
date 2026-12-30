import { Injectable } from '@angular/core';
import { reply } from '@shared/mock/mock-responses';
import { PublicPlan } from '../model/public-plan.model';
import { IPublicPlansRepository } from './public-plans.repository';

const NONE = { offers: false, coupons: false, points: false, export: false, branchComparison: false };
const PAID = { offers: true, coupons: true, points: true, export: true };

/** Placeholder prices: the real ones are not decided yet. */
export const MOCK_PLANS: PublicPlan[] = [
  { id: 1, nameAr: 'الأساسية', monthlyPrice: 299, yearlyPrice: 2990, maxBranches: 1, maxBarbers: 5, ...NONE },
  { id: 2, nameAr: 'المتقدمة', monthlyPrice: 599, yearlyPrice: 5990, maxBranches: 3, maxBarbers: 15, ...NONE, ...PAID },
  { id: 3, nameAr: 'الكاملة', monthlyPrice: 999, yearlyPrice: 9990, maxBranches: null, maxBarbers: null, ...PAID, branchComparison: true },
];

@Injectable()
export class PublicPlansMockRepository implements IPublicPlansRepository {
  list() {
    return reply(MOCK_PLANS);
  }
}
