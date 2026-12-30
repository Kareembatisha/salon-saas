import { SalonStatus } from '../../salons/model/salon.model';
import { lastAndChange, statusGroups } from './overview-numbers';

describe('home numbers', () => {
  it('puts grace with suspended and leaves refused requests out', () => {
    const groups = statusGroups([
      { status: SalonStatus.Grace, count: 1 },
      { status: SalonStatus.Suspended, count: 2 },
      { status: SalonStatus.Rejected, count: 9 },
    ]);
    expect(groups.find((group) => group.key === 'STOPPED')?.count).toBe(3);
    expect(groups.reduce((sum, group) => sum + group.count, 0)).toBe(3);
  });

  it('compares the last month with the one before', () => {
    expect(lastAndChange([11480, 12400])).toEqual({ value: 12400, previous: 11480, percent: 8 });
    expect(lastAndChange([0, 5]).percent).toBeNull();
    expect(lastAndChange([])).toEqual({ value: 0, previous: null, percent: null });
  });
});
