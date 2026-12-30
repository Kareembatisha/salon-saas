import { PointsDiscountLimit } from '../model/settings.model';

/** A booking to show what a percent or a limit means in money. */
export const EXAMPLE_BOOKING_TOTAL = 340;

const round2 = (value: number) => Math.round(value * 100) / 100;

export function noShowExample(feePercent: number, total = EXAMPLE_BOOKING_TOTAL) {
  const fee = round2((total * feePercent) / 100);
  return { total, fee, refund: round2(total - fee) };
}

/** The most points can take off that booking; null with no limit or no usable value yet. */
export function maxDiscountExample(limit: PointsDiscountLimit, value: number | null, total = EXAMPLE_BOOKING_TOTAL): number | null {
  if (limit === PointsDiscountLimit.None || value === null || !(value > 0)) return null;
  return round2(Math.min(total, limit === PointsDiscountLimit.Percent ? (total * value) / 100 : value));
}
