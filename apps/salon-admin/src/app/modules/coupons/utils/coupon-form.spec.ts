import { CouponDetails, DiscountType } from '../model/coupon.model';
import { couponRules, createCouponForm, toCouponPayload } from './coupon-form';

const problem = (patch: object) => {
  const form = createCouponForm(true);
  form.patchValue({ discountValue: 10, startDate: new Date(2030, 0, 1), ...patch });
  return Object.keys(couponRules(form) ?? {})[0] ?? null;
};

describe('coupon form', () => {
  it('checks the rules across fields', () => {
    expect(problem({})).toBeNull();
    expect(problem({ discountValue: 100 })).toBe('percent');
    expect(problem({ discountType: DiscountType.Fixed, discountValue: 50, minOrderAmount: 50 })).toBe('minOrderFixed');
    expect(problem({ endDate: new Date(2029, 0, 1) })).toBe('endBeforeStart');
    expect(problem({ allBranches: false })).toBe('branches');
  });

  it('keeps the usage limit at or above what was used', () => {
    const form = createCouponForm(true, { usedCount: 34, branches: [] } as unknown as CouponDetails);
    form.controls.usageLimit.setValue(20);
    expect(form.controls.usageLimit.errors).toEqual({ belowUsed: { used: 34 } });
    form.controls.usageLimit.setValue(34);
    expect(form.controls.usageLimit.errors).toBeNull();
  });

  it('drops what does not apply', () => {
    const form = createCouponForm(true);
    form.patchValue({ code: 'eid25', discountType: DiscountType.Fixed, discountValue: 25, maxDiscountAmount: 10, branchIds: [1] });
    const payload = toCouponPayload(form);
    expect([payload.code, payload.maxDiscountAmount, payload.branchIds]).toEqual(['EID25', null, []]);
  });
});
