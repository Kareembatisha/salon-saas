import { SalonStatus } from '../model/salon.model';
import { addMonths, can, salonActions } from './salon-status';

describe('salon states', () => {
  it('offers only what each state allows', () => {
    expect(salonActions(SalonStatus.Pending)).toEqual(['approve', 'reject']);
    for (const status of [SalonStatus.Trial, SalonStatus.Active, SalonStatus.Grace]) {
      expect(can(status, 'suspend')).toBe(true);
      expect(can(status, 'approve')).toBe(false);
    }
    expect(salonActions(SalonStatus.Suspended)).toEqual(['reactivate']);
    expect(salonActions(SalonStatus.Rejected)).toEqual([]);
  });

  it('previews the new end date without spilling into the next month', () => {
    expect(addMonths('2026-12-30T00:00:00Z', 3)).toBe('2027-03-30T00:00:00.000Z');
    expect(addMonths('2027-01-31T00:00:00Z', 1)).toBe('2027-02-28T00:00:00.000Z');
  });
});
