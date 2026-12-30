import { PointsDiscountLimit } from '../model/settings.model';
import { maxDiscountExample, noShowExample } from './settings-examples';

describe('settings examples', () => {
  it('splits the example booking between fee and refund', () => {
    expect(noShowExample(25)).toEqual({ total: 340, fee: 85, refund: 255 });
  });

  it('never takes off more than the booking', () => {
    expect(maxDiscountExample(PointsDiscountLimit.Percent, 50)).toBe(170);
    expect(maxDiscountExample(PointsDiscountLimit.None, 50)).toBeNull();
    expect(maxDiscountExample(PointsDiscountLimit.Percent, null)).toBeNull();
  });
});
