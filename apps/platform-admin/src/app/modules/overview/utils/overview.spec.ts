import { dailyBars, daysSince, missingSteps } from './overview';

describe('overview numbers', () => {
  it('names the month on the first bar and on a month’s first day only', () => {
    const bars = dailyBars([
      { date: '2026-12-30', count: 1 },
      { date: '2026-12-31', count: 2 },
      { date: '2027-01-01', count: 3 },
    ]);
    expect(bars.map((bar) => bar.axis)).toEqual(['30/12', '31', '01/01']);
    expect(bars.map((bar) => bar.current)).toEqual([false, false, true]);
  });

  it('counts whole days in the form Arabic needs', () => {
    const now = Date.parse('2027-01-01T12:00:00Z');
    expect(daysSince('2027-01-01T10:00:00Z', now)).toEqual({ count: 0, form: 'TODAY' });
    expect(daysSince('2026-12-29T10:00:00Z', now)).toEqual({ count: 3, form: 'FEW' });
    expect(daysSince('2026-12-01T10:00:00Z', now).form).toBe('MANY');
  });

  it('lists what a salon still has to add', () => {
    expect(missingSteps({ hasBranch: true, hasChair: true, hasBarber: false, hasService: false })).toEqual(['hasBarber', 'hasService']);
  });
});
