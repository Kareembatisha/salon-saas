import { leavePayload, LeaveForm } from './leave-payload';

const form: LeaveForm = { when: null, fromDate: null, toDate: null, fromTime: null, toTime: null, reason: ' ' };

describe('leavePayload', () => {
  it('asks when', () => {
    expect(leavePayload(form, '2026-12-31')).toBe('BARBERS.PICK_WHEN');
  });

  it('takes tomorrow across the year, with no empty reason', () => {
    expect(leavePayload({ ...form, when: 'tomorrow' }, '2026-12-31')).toEqual({
      fromDate: '2027-01-01',
      toDate: '2027-01-01',
      startTime: null,
      endTime: null,
      reason: null,
    });
  });

  it('refuses a range that ends before it starts', () => {
    expect(leavePayload({ ...form, when: 'days', fromDate: '2027-01-05', toDate: '2027-01-02' }, '2026-12-31')).toBe('BARBERS.LEAVE_DATES');
  });

  it('needs two different times for hours', () => {
    const at = new Date(2026, 11, 31, 16, 0);
    expect(leavePayload({ ...form, when: 'hours', fromDate: '2026-12-31', fromTime: at, toTime: at }, '2026-12-31')).toBe('BARBERS.TIMES_INVALID');
  });
});
