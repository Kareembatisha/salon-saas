import { sentAt } from './notification-time';

describe('sentAt', () => {
  it('reads a time without a zone as UTC', () => {
    expect(sentAt('2026-12-27T10:00:00.000').toISOString()).toBe('2026-12-27T10:00:00.000Z');
  });

  it('leaves a zone the time already has', () => {
    expect(sentAt('2026-12-27T10:00:00Z').toISOString()).toBe('2026-12-27T10:00:00.000Z');
    expect(sentAt('2026-12-27T12:00:00+02:00').toISOString()).toBe('2026-12-27T10:00:00.000Z');
  });
});
