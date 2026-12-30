import { dayForm, daysBetween } from './days';

describe('days', () => {
  it('counts Cairo days, not 24-hour spans', () => {
    // 23:00 UTC is already the next day in Cairo.
    expect(daysBetween('2026-12-27T10:00:00Z', '2026-12-29T23:00:00Z')).toBe(3);
    expect(daysBetween('2026-12-27T10:00:00Z', '2026-12-26T10:00:00Z')).toBe(-1);
  });

  it('picks the wording', () => {
    expect([0, 1, 2, 3, 11].map(dayForm)).toEqual(['TODAY', 'ONE', 'TWO', 'FEW', 'MANY']);
  });
});
