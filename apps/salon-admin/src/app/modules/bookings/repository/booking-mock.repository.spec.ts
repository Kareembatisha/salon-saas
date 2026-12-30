import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { ErrorNotifier } from '@shared/core/interceptors/error-notifier';
import { MockBooking, MockDb } from '../../../mock/db';
import { BookingItemType, BookingSource, BookingStatus, BookingTab, NewBooking, PaymentMethod } from '../model/booking.model';
import { BookingMockRepository } from './booking-mock.repository';

const minutes = (from: number) => new Date(Date.now() + from * 60_000).toISOString();
const booking = (id: number, startAt: string, extra: Partial<MockBooking> = {}): MockBooking => ({
  id, bookingNumber: String(id), branchId: 1, customerId: 1, barberId: 1, serviceIds: [1], startAt,
  status: BookingStatus.Confirmed, isInProgress: false, method: PaymentMethod.Card, ...extra,
});

describe('BookingMockRepository', () => {
  let repository: BookingMockRepository;
  let db: MockDb;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [{ provide: ErrorNotifier, useValue: { report: () => {} } }] });
    repository = TestBed.inject(BookingMockRepository);
    db = TestBed.inject(MockDb);
  });

  const actions = async (b: MockBooking) => {
    db.bookings = [b];
    return (await firstValueFrom(repository.byId(b.id))).data!.actions;
  };

  it('lets a session start from 15 minutes early, not before', async () => {
    expect((await actions(booking(1, minutes(40)))).canStart).toBe(false);
    expect((await actions(booking(1, minutes(10)))).canStart).toBe(true);
    expect((await actions(booking(1, minutes(10)))).canNoShow).toBe(false);
  });

  it('keeps cancel open until the booking ends, even once started', async () => {
    expect((await actions(booking(1, minutes(-5), { isInProgress: true }))).canCancel).toBe(true);
    expect((await actions(booking(1, minutes(-600)))).canCancel).toBe(false);
  });

  it('cancels only with a written reason, which the details then show', async () => {
    db.bookings = [booking(1, minutes(60))];
    await expect(firstValueFrom(repository.cancel(1, '  '))).rejects.toBeTruthy();
    await firstValueFrom(repository.cancel(1, ' الحلاق اعتذر '));
    const { data } = await firstValueFrom(repository.byId(1));
    expect(data!.cancellation).toMatchObject({ note: 'الحلاق اعتذر', reason: null });
  });

  it('keeps the fee out of a missed booking refund', async () => {
    db.bookings = [booking(1, minutes(-30))];
    await firstValueFrom(repository.noShow(1));
    const { data } = await firstValueFrom(repository.byId(1));
    const total = data!.payment.totalPrice;
    expect(data!.refund).toMatchObject({ amount: total * 0.75, feeAmount: total * 0.25 });
  });

  it('splits the tabs into coming and gone, and counts today whatever the tab', async () => {
    db.bookings = [
      booking(1, minutes(60 * 48)),
      booking(2, minutes(-60 * 48)),
      booking(3, minutes(60 * 72), { status: BookingStatus.Cancelled }),
      booking(4, minutes(1), { status: BookingStatus.AwaitingPayment }),
    ];
    const ids = async (tab: BookingTab) => (await firstValueFrom(repository.list({ pageNumber: 1, pageSize: 10, tab }))).data!.map((row) => row.id);
    expect(await ids(BookingTab.Upcoming)).toEqual([1]);
    expect(await ids(BookingTab.Past)).toEqual([3, 2]);
    expect(await ids(BookingTab.All)).toEqual([3, 1, 2]);
    const { meta } = await firstValueFrom(repository.list({ pageNumber: 1, pageSize: 10, tab: BookingTab.Past }));
    expect(meta!.additionalData).toEqual({ todayCount: 0 });
  });

  describe('booking from the dashboard', () => {
    const items = [{ itemType: BookingItemType.Service, id: 1 }];
    const basket = { branchId: 1, items };

    beforeEach(() => {
      // A Wednesday, ten in the morning in Cairo: the branch is open until eleven at night.
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date('2026-01-14T08:00:00Z'));
      db.bookings = [];
    });
    afterEach(() => vi.useRealTimers());

    const request = async (extra: Partial<NewBooking> = {}): Promise<NewBooking> => {
      const { data } = await firstValueFrom(repository.slots(basket));
      return { ...basket, startAt: data!.slots[0].startAt, barberId: 1, source: BookingSource.Salon, customer: { fullName: 'سامح', phoneNumber: null }, ...extra };
    };

    it('offers only times that have not started, as Cairo wall time', async () => {
      const { data } = await firstValueFrom(repository.slots(basket));
      expect(data!.slots[0].startAt).toBe('2026-01-14T10:30:00');
      expect(data!).toMatchObject({ durationMinutes: 30, totalPrice: 100 });
    });

    it('needs a mobile for a phone booking, and returns it as +20', async () => {
      await expect(firstValueFrom(repository.create(await request({ source: BookingSource.Phone })))).rejects.toMatchObject({ status: 400 });
      const booking = await request({ source: BookingSource.Phone, customer: { fullName: 'سامح', phoneNumber: '01012345678' } });
      const { data } = await firstValueFrom(repository.create(booking));
      expect((await firstValueFrom(repository.byId(data!.id))).data!.customer).toMatchObject({ phoneNumber: '+201012345678', id: null, visitsCount: null });
    });

    it('refuses a barber who was just taken', async () => {
      const booking = await request();
      await firstValueFrom(repository.create(booking));
      await expect(firstValueFrom(repository.create(booking))).rejects.toMatchObject({ status: 409 });
    });

    it('locks cancelling while the money is recorded, until it is undone', async () => {
      const { data } = await firstValueFrom(repository.create(await request()));
      const id = data!.id;
      await firstValueFrom(repository.setPayment(id, true));
      expect((await firstValueFrom(repository.byId(id))).data!.actions).toMatchObject({ canCancel: false, canMarkPaid: false, canUndoPayment: true });
      await expect(firstValueFrom(repository.cancel(id, 'x'))).rejects.toMatchObject({ status: 409 });
      await firstValueFrom(repository.setPayment(id, false));
      expect((await firstValueFrom(repository.byId(id))).data!.actions).toMatchObject({ canCancel: true, canMarkPaid: true });
    });
  });
});
