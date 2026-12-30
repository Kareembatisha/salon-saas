import { createBranchForm, toBranchPayload } from './branch-form';
import { openUntil } from './branch-hours';

const day = (openTime: string, closeTime: string, isOpen = true) => {
  const group = createBranchForm().controls.workingHours.at(0);
  group.patchValue({ isOpen, openTime, closeTime });
  return Object.keys(group.errors ?? {})[0] ?? null;
};

describe('branch form', () => {
  it('checks a day like the backend', () => {
    expect(day('10:00', '23:00')).toBeNull();
    expect(day('10:00', '01:00')).toBeNull();
    expect(day('10:00', '07:00')).toBe('overnightClose');
    expect(day('10:00', '10:30')).toBe('minimumDuration');
    expect(day('', '', false)).toBeNull();
  });

  it('sends no times for a closed day', () => {
    const [first] = toBranchPayload(createBranchForm()).workingHours;
    expect([first.dayOfWeek, first.openTime, first.closeTime]).toEqual([6, null, null]);
  });

  it('knows a night shift is still open', () => {
    const hours = [6, 0, 1, 2, 3, 4, 5].map((dayOfWeek) => ({ dayOfWeek, isOpen: dayOfWeek !== 5, openTime: '10:00', closeTime: '01:00' }));
    // Saturday 00:30 in Cairo belongs to Friday, a day off; Sunday 00:30 belongs to Saturday.
    expect(openUntil(hours, new Date('2026-12-25T22:30:00Z'))).toBeNull();
    expect(openUntil(hours, new Date('2026-12-26T22:30:00Z'))).toBe('01:00');
  });
});
