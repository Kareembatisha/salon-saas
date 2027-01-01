import { cairoToday, dayMonth, fromIsoDay, toIsoDay , asUtc, relativeDay } from './date';

describe('dates', () => {
  it('keeps the day through the API form', () => {
    expect(toIsoDay(fromIsoDay('2026-03-05'))).toBe('2026-03-05');
    expect(dayMonth('2026-03-05')).toBe('05/03');
  });

  it('reads today in Cairo, not in UTC', () => {
    expect(cairoToday(new Date('2026-12-26T22:30:00Z'))).toBe('2026-12-27');
  });
});

describe('server times', () => {
  const now = new Date('2026-12-31T20:00:00Z');

  it('reads a time without a zone as UTC', () => {
    expect(asUtc('2026-12-31T10:30:00')).toBe('2026-12-31T10:30:00Z');
    expect(asUtc('2026-12-31T10:30:00Z')).toBe('2026-12-31T10:30:00Z');
    expect(asUtc('2026-12-31T10:30:00+02:00')).toBe('2026-12-31T10:30:00+02:00');
  });

  it('names today and yesterday in Cairo, and dates the rest', () => {
    expect(relativeDay('2026-12-31T10:00:00', now)).toEqual({ key: 'TODAY' });
    expect(relativeDay('2026-12-30T10:00:00', now)).toEqual({ key: 'YESTERDAY' });
    expect(relativeDay('2026-12-22T10:00:00', now)).toEqual({ text: '22/12' });
    expect(relativeDay('2025-12-22T10:00:00', now)).toEqual({ text: '22/12/2025' });
  });
});
