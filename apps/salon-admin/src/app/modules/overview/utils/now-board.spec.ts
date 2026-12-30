import { BarberNowStatus, OverviewData } from '../model/overview.model';
import { nowBoard } from './now-board';

const booking = (barberId: number, extra: object = {}) => ({
  bookingId: barberId, bookingNumber: '1', customerName: 'a', barberId, barberName: 'b', items: [], startAt: '2026-12-27T16:00:00', ...extra,
});

describe('now board', () => {
  const data = {
    generatedAt: '2026-12-27T16:10:00',
    barbers: {
      items: [1, 2, 3, 4].map((barberId) => ({
        barberId, fullName: `n${barberId}`, status: barberId === 4 ? BarberNowStatus.Off : BarberNowStatus.Available,
      })),
    },
    inSession: [booking(1, { expectedEndAt: '2026-12-27T16:00:00' })],
    next: [booking(2, { isLate: true, canStart: true })],
  } as unknown as OverviewData;

  it('puts the one to start first and folds those off', () => {
    const board = nowBoard(data);
    expect(board.rows.map((row) => row.id)).toEqual([2, 1, 3]);
    expect(board.off).toEqual(['n4']);
  });

  it('counts how late a booking and a session are', () => {
    const board = nowBoard(data);
    expect(board.rows[0].upcoming[0].lateMinutes).toBe(10);
    expect(board.rows[1].sessions[0].overMinutes).toBe(10);
  });
});
