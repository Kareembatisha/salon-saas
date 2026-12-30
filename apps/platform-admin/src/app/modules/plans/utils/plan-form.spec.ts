import { featureSummary, toLimit } from './plan-form';

const none = { offers: false, coupons: false, points: false, export: false, branchComparison: false };

describe('plan form', () => {
  it('reads an empty limit as unlimited and refuses anything but a count', () => {
    expect(toLimit('  ')).toBeNull();
    expect(toLimit('3')).toBe(3);
    expect(toLimit('٣')).toBe(3);
    for (const bad of ['0', '-1', '1.5', 'x']) expect(toLimit(bad)).toBeUndefined();
  });

  it('sums up what a plan opens', () => {
    expect(featureSummary(none)).toBe('none');
    expect(featureSummary({ ...none, offers: true, export: true })).toEqual(['offers', 'export']);
    expect(featureSummary({ offers: true, coupons: true, points: true, export: true, branchComparison: true })).toBe('all');
  });
});
