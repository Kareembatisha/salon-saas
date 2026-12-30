import { halfFilled, isDefaultWeek, toWeek } from './barber-week';

describe('barber week', () => {
  it('fills the days the backend did not send', () => {
    const week = toWeek([{ dayOfWeek: 5, isWorking: false, startTime: null, endTime: null }]);
    expect(week.length).toBe(7);
    expect(isDefaultWeek(week)).toBe(false);
    expect(isDefaultWeek(toWeek())).toBe(true);
  });

  it('refuses one time without the other', () => {
    expect(halfFilled([{ dayOfWeek: 1, isWorking: true, startTime: '10:00', endTime: null }])).toBe(true);
    expect(halfFilled(toWeek())).toBe(false);
  });
});
