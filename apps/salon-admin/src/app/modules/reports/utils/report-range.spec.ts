import { rangeProblem } from './report-range';

describe('report range', () => {
  it('needs both days, in order, within a year', () => {
    expect(rangeProblem(null, new Date(2026, 0, 1))).toBe('required');
    expect(rangeProblem(new Date(2026, 0, 2), new Date(2026, 0, 1))).toBe('order');
    expect(rangeProblem(new Date(2025, 0, 1), new Date(2026, 0, 2))).toBe('tooLong');
    expect(rangeProblem(new Date(2026, 0, 1), new Date(2026, 0, 1))).toBeNull();
    expect(rangeProblem(new Date(2026, 0, 1), new Date(2026, 0, 3), new Date(2026, 0, 2))).toBe('future');
  });
});
