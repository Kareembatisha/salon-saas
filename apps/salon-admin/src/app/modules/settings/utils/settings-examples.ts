/** A booking to show what a percent means in money. */
export const EXAMPLE_BOOKING_TOTAL = 340;

export function noShowExample(feePercent: number, total = EXAMPLE_BOOKING_TOTAL) {
  return { total, fee: Math.round(total * feePercent) / 100 };
}
