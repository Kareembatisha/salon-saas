import { AbstractControl, FormControl, FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { cairoToday, fromIsoDay, toIsoDay } from '@shared/utils/date';
import { notBlank } from '@shared/validators/form-error';
import { AMOUNT_MAX, CODE, CouponDetails, CouponPayload, DiscountType, LIMIT_MAX, NAME_MAX_LENGTH, PERCENT } from '../model/coupon.model';

const isBlank = (value: unknown) => value === null || value === undefined || value === '';

export const code: ValidatorFn = ({ value }) =>
  new RegExp(`^[A-Za-z0-9]{${CODE.min},${CODE.max}}$`).test(value) ? null : { code: true };

const limit: ValidatorFn = ({ value }) =>
  isBlank(value) || (Number.isInteger(value) && value >= 1 && value <= LIMIT_MAX) ? null : { limit: true };

const amount: ValidatorFn = ({ value }) => (isBlank(value) || (value > 0 && value <= AMOUNT_MAX) ? null : { amount: true });

/** The rules that involve more than one field. */
export const couponRules: ValidatorFn = (group: AbstractControl) => {
  const value = group.getRawValue();
  if (value.endDate && value.startDate && value.endDate < value.startDate) return { endBeforeStart: true };
  if (value.discountType === DiscountType.Percent) {
    if (!isBlank(value.discountValue) && (value.discountValue < PERCENT.min || value.discountValue > PERCENT.max)) return { percent: true };
  } else if (!isBlank(value.minOrderAmount) && value.minOrderAmount <= value.discountValue) {
    return { minOrderFixed: true };
  }
  return !value.allBranches && !value.branchIds.length ? { branches: true } : null;
};

export type CouponForm = ReturnType<typeof createCouponForm>;

/** `canUseAll`: whether this user may make a coupon for every branch. */
export function createCouponForm(canUseAll: boolean, coupon?: CouponDetails) {
  const name = (value = '') =>
    new FormControl(value, { nonNullable: true, validators: [Validators.required, notBlank, Validators.maxLength(NAME_MAX_LENGTH)] });
  const number = (value: number | null | undefined, ...validators: ValidatorFn[]) => new FormControl<number | null>(value ?? null, validators);
  // The limit cannot go under what has already been used.
  const notUnderUsed: ValidatorFn = ({ value }) =>
    coupon && !isBlank(value) && value < coupon.usedCount ? { belowUsed: { used: coupon.usedCount } } : null;
  // A new coupon cannot start in the past; a saved one keeps its date.
  const notPast: ValidatorFn = ({ value }) => (coupon || !value || toIsoDay(value)! >= cairoToday() ? null : { past: true });
  return new FormGroup(
    {
      code: new FormControl(coupon?.code ?? '', { nonNullable: true, validators: code }),
      nameAr: name(coupon?.nameAr),
      nameEn: name(coupon?.nameEn),
      discountType: new FormControl(coupon?.discountType ?? DiscountType.Percent, { nonNullable: true }),
      discountValue: number(coupon?.discountValue, Validators.required, amount),
      maxDiscountAmount: number(coupon?.maxDiscountAmount, amount),
      minOrderAmount: number(coupon?.minOrderAmount, amount),
      startDate: new FormControl<Date | null>(fromIsoDay(coupon?.startDate), [Validators.required, notPast]),
      endDate: new FormControl<Date | null>(fromIsoDay(coupon?.endDate)),
      usageLimit: number(coupon?.usageLimit, limit, notUnderUsed),
      perCustomerLimit: number(coupon ? coupon.perCustomerLimit : 1, limit),
      firstBookingOnly: new FormControl(coupon?.firstBookingOnly ?? false, { nonNullable: true }),
      allBranches: new FormControl(coupon?.allBranches ?? canUseAll, { nonNullable: true }),
      branchIds: new FormControl(coupon?.branches.map((branch) => branch.id) ?? [], { nonNullable: true }),
    },
    { validators: couponRules },
  );
}

export function toCouponPayload(form: CouponForm): CouponPayload {
  const value = form.getRawValue();
  return {
    ...value,
    code: value.code.toUpperCase(),
    nameAr: value.nameAr.trim(),
    nameEn: value.nameEn.trim(),
    discountValue: value.discountValue!,
    maxDiscountAmount: value.discountType === DiscountType.Percent ? value.maxDiscountAmount : null,
    startDate: toIsoDay(value.startDate)!,
    endDate: toIsoDay(value.endDate),
    branchIds: value.allBranches ? [] : value.branchIds,
  };
}
