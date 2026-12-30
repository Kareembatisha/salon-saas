import { cairoToday, dayMonth, fromIsoDay, toIsoDay } from './date';

describe('dates', () => {
  it('keeps the day through the API form', () => {
    expect(toIsoDay(fromIsoDay('2026-03-05'))).toBe('2026-03-05');
    expect(dayMonth('2026-03-05')).toBe('05/03');
  });

  it('reads today in Cairo, not in UTC', () => {
    expect(cairoToday(new Date('2026-12-26T22:30:00Z'))).toBe('2026-12-27');
  });
});
