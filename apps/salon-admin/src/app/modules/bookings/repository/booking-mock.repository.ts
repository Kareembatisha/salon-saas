import { Injectable, inject } from '@angular/core';
import { cairoToday } from '@shared/utils/date';
import { MockBooking, MockDb, MockLine } from '../../../mock/db';
import { matches, mockFailure, reply, replyPage } from '@shared/mock/mock-responses';
import { isEgyptianMobile, toLocalMobile } from '@shared/utils/egypt-phone';
import {
  BOOKING_ITEMS_MAX,
  BarberAvailability,
  BarbersRequest,
  BookingItemRef,
  BookingItemType,
  BookingSource,
  BookingStatus,
  BookingTab,
  BookingsQuery,
  CANCEL_REASON_MAX,
  CUSTOMER_NAME_MAX,
  CancelReason,
  NewBooking,
  PaymentMethod,
  SlotsRequest,
} from '../model/booking.model';
import { bookingDay, bookingEnd, salonInstant, salonWallTime } from '../utils/booking-time';
import { BookingRepository } from './booking.repository';

/** How early a session may be started, as the server allows. */
const START_EARLY_MS = 15 * 60_000;
const SLOT_MINUTES = 30;
/** The mock keeps no rota, so these are the barbers who are off today. */
const OFF_TODAY = [11, 12];
/** Who is signed in, as far as the mock goes. */
const EMPLOYEE = 'أحمد سامي';

/** A wall-time string moved on by some minutes. */
const later = (wall: string, minutes: number) => new Date(Date.parse(`${wall}Z`) + minutes * 60_000).toISOString().slice(0, 19);

@Injectable({ providedIn: 'root' })
export class BookingMockRepository implements BookingRepository {
  private readonly db = inject(MockDb);
  private readonly fail = mockFailure();

  list(query: BookingsQuery) {
    const today = cairoToday();
    const tab = query.tab ?? BookingTab.All;
    const scoped = this.db.bookings.filter((b) => (query.branchId === undefined || b.branchId === query.branchId) && (query.customerId === undefined || b.customerId === query.customerId));
    const soonestFirst = tab === BookingTab.Today || tab === BookingTab.Upcoming;
    const rows = scoped
      .filter((b) => tab === BookingTab.All || (tab === BookingTab.Today ? bookingDay(b.startAt) === today : this.upcoming(b) === (tab === BookingTab.Upcoming)))
      .filter((b) => query.barberId === undefined || b.barberId === query.barberId)
      .filter((b) => (!query.statuses || query.statuses.includes(b.status)) && (!query.paymentMethods || query.paymentMethods.includes(b.method)))
      .filter((b) => !query.sources || query.sources.includes(b.source ?? BookingSource.App))
      .filter((b) => !query.completedUnpaid || (b.status === BookingStatus.Completed && !this.db.bookingRow(b).payment.isPaid))
      .filter((b) => (!query.dateFrom || bookingDay(b.startAt) >= query.dateFrom) && (!query.dateTo || bookingDay(b.startAt) <= query.dateTo))
      .filter((b) => {
        const { customer } = this.db.bookingRow(b);
        return matches(query.search, b.bookingNumber, customer.fullName, customer.phoneNumber);
      })
      .sort((a, b) => (soonestFirst ? a.startAt.localeCompare(b.startAt) : b.startAt.localeCompare(a.startAt)))
      .map((b) => this.db.bookingRow(b));
    return replyPage(rows, query, { todayCount: scoped.filter((b) => bookingDay(b.startAt) === today).length });
  }

  byId(id: number) {
    const booking = this.find(id);
    if (!booking) return this.fail(404, 'Booking not found');
    const row = this.db.bookingRow(booking);
    const items = this.db.lines(booking);
    const durationMinutes = items.reduce((sum, item) => sum + item.durationMinutes, 0);
    const barber = this.db.barbers.find((item) => item.id === booking.barberId);
    const branch = this.db.branch(booking.branchId)!;
    const history = booking.customerId === null ? null : this.db.bookings.filter((item) => item.customerId === booking.customerId);
    const subtotal = items.reduce((sum, item) => sum + item.price, 0);
    const atSalon = booking.method === PaymentMethod.Salon;
    const cancelled = booking.status === BookingStatus.Cancelled;
    const started = booking.isInProgress;
    return reply({
      ...row,
      startedAt: started ? booking.startAt : null,
      createdByName: booking.createdByName ?? null,
      cancellation: cancelled
        ? {
            cancelledAt: booking.startAt,
            cancelledByBranch: true,
            cancelledByName: EMPLOYEE,
            reason: booking.cancelNote ? null : CancelReason.ChangeOfPlans,
            note: booking.cancelNote ?? null,
          }
        : null,
      durationMinutes,
      barber: { id: booking.barberId, fullName: barber?.fullName ?? '' },
      chair: { id: 1, name: 'كرسي 1' },
      branch: { id: branch.id, nameAr: branch.nameAr, nameEn: branch.nameEn },
      items,
      payment: {
        ...row.payment,
        subtotal,
        // Card and wallet bookings are old app ones, paid as they were made.
        paidAt: atSalon ? (booking.paidAt ?? null) : booking.startAt,
        paidByName: atSalon ? (booking.paidByName ?? null) : null,
      },
      customer: {
        ...row.customer,
        id: booking.customerId,
        visitsCount: history?.filter((item) => item.status === BookingStatus.Completed).length ?? null,
        noShowCount: history?.filter((item) => item.status === BookingStatus.NoShow).length ?? null,
      },
      actions: {
        canStart: this.allowed(booking, 'canStart'),
        canComplete: this.allowed(booking, 'canComplete'),
        canNoShow: this.allowed(booking, 'canNoShow'),
        canCancel: this.allowed(booking, 'canCancel'),
        canReassign: this.allowed(booking, 'canReassign'),
        canMarkPaid: this.payable(booking) && !booking.paidAt,
        canUndoPayment: this.payable(booking) && !!booking.paidAt,
      },
    });
  }

  start(id: number) {
    return this.change(id, 'canStart', { isInProgress: true });
  }

  complete(id: number) {
    return this.change(id, 'canComplete', { isInProgress: false, status: BookingStatus.Completed });
  }

  noShow(id: number) {
    return this.change(id, 'canNoShow', { status: BookingStatus.NoShow });
  }

  cancel(id: number, reason: string) {
    const note = reason.trim();
    if (!note || note.length > CANCEL_REASON_MAX) return this.fail(400, 'Validation failed', { Reason: 'Required, up to 500 characters' });
    return this.change(id, 'canCancel', { status: BookingStatus.Cancelled, isInProgress: false, cancelNote: note });
  }

  reassign(id: number, barberId: number) {
    return this.change(id, 'canReassign', { barberId });
  }

  options(branchId: number) {
    if (!this.db.branch(branchId)?.isVisible) return this.fail(404, 'Branch not found');
    const name = ({ id, nameAr, nameEn }: { id: number; nameAr: string; nameEn: string }) => ({ id, nameAr, nameEn });
    const services = this.db.services.filter((service) => service.prices[branchId]?.isActive);
    const bundled = (serviceIds: number[]) => ({
      originalPrice: this.db.bundle(branchId, serviceIds).originalPrice,
      services: this.db.services.filter((service) => serviceIds.includes(service.id)).map(name),
    });
    const today = cairoToday();
    return reply({
      services: services.map((service) => ({ ...name(service), price: service.prices[branchId].price! })),
      packages: this.db.packages
        .filter((p) => p.branchId === branchId && p.isActive && this.db.allActive(branchId, p.serviceIds))
        .map((p) => ({ ...name(p), ...bundled(p.serviceIds), price: p.price, savings: bundled(p.serviceIds).originalPrice - p.price })),
      offers: this.db.offers
        .filter((o) => o.branchId === branchId && !o.stoppedAt && o.startDate <= today && (!o.endDate || o.endDate >= today))
        .filter((o) => (o.maxBookings === null || o.bookingsCount < o.maxBookings) && this.db.allActive(branchId, o.serviceIds))
        .map((o) => {
          const { originalPrice, services } = bundled(o.serviceIds);
          return { ...name(o), originalPrice, services, price: o.price, savingPercent: Math.round((1 - o.price / originalPrice) * 100), imageUrl: o.imageUrl, endsAt: o.endDate };
        }),
    });
  }

  slots(request: SlotsRequest) {
    const basket = this.basket(request.branchId, request.items);
    if ('errors' in basket) return this.fail(400, 'Validation failed', basket.errors);
    const { durationMinutes, totalPrice } = basket;
    return reply({ durationMinutes, totalPrice, slots: this.todaySlots(request.branchId, durationMinutes) });
  }

  barbers(request: BarbersRequest) {
    const basket = this.basket(request.branchId, request.items);
    if ('errors' in basket) return this.fail(400, 'Validation failed', basket.errors);
    if (!this.todaySlots(request.branchId, basket.durationMinutes).some((slot) => slot.startAt === request.startAt)) {
      return this.fail(400, 'Validation failed', { StartAt: 'This time is not available today' });
    }
    const barbers = this.db.barbers
      .filter((b) => b.branchId === request.branchId && b.isActive)
      .map((b) => ({
        id: b.id,
        fullName: b.fullName,
        imageUrl: b.imageUrl,
        status: OFF_TODAY.includes(b.id)
          ? BarberAvailability.NotWorking
          : this.busy(b.id, request.startAt, basket.durationMinutes)
            ? BarberAvailability.Busy
            : BarberAvailability.Available,
      }));
    return reply({ anyAvailable: barbers.some((b) => b.status === BarberAvailability.Available), barbers });
  }

  create(request: NewBooking) {
    const basket = this.basket(request.branchId, request.items);
    if ('errors' in basket) return this.fail(400, 'Validation failed', basket.errors);
    const fullName = request.customer.fullName.trim();
    const typed = request.customer.phoneNumber?.trim() ?? '';
    const local = toLocalMobile(typed);
    const errors: Record<string, string> = {};
    if (!fullName || fullName.length > CUSTOMER_NAME_MAX) errors['Customer.FullName'] = 'Required, up to 100 characters';
    if (request.source !== BookingSource.Salon && request.source !== BookingSource.Phone) errors['Source'] = 'Choose where the booking came from';
    if (typed ? !isEgyptianMobile(local) : request.source === BookingSource.Phone) errors['Customer.PhoneNumber'] = 'Enter an Egyptian mobile number';
    if (Object.keys(errors).length) return this.fail(400, 'Validation failed', errors);

    const slot = this.todaySlots(request.branchId, basket.durationMinutes).find((item) => item.startAt === request.startAt);
    if (!slot) return this.fail(400, 'Validation failed', { StartAt: 'This time is not available today' });
    const barber = this.db.barbers.find((b) => b.id === request.barberId && b.branchId === request.branchId && b.isActive);
    if (!slot.isAvailable || !barber || OFF_TODAY.includes(barber.id) || this.busy(barber.id, request.startAt, basket.durationMinutes)) {
      return this.fail(409, 'This time was just taken');
    }

    for (const item of request.items) {
      const offer = item.itemType === BookingItemType.Offer && this.db.offers.find((o) => o.id === item.id);
      if (offer) offer.bookingsCount++;
    }
    const id = this.db.nextId();
    const booking: MockBooking = {
      id,
      bookingNumber: String(id),
      branchId: request.branchId,
      customerId: null,
      barberId: barber.id,
      serviceIds: basket.serviceIds,
      lines: basket.lines,
      startAt: salonInstant(request.startAt),
      status: BookingStatus.Confirmed,
      isInProgress: false,
      method: PaymentMethod.Salon,
      source: request.source,
      walkIn: { fullName, phoneNumber: typed ? `+20${local}` : null },
      createdByName: EMPLOYEE,
    };
    this.db.bookings.push(booking);
    return reply({
      id,
      bookingNumber: booking.bookingNumber,
      status: booking.status,
      source: request.source,
      startAt: request.startAt,
      endAt: slot.endAt,
      barberId: barber.id,
      barberFullName: barber.fullName,
      totalPrice: basket.totalPrice,
    });
  }

  setPayment(id: number, isPaid: boolean) {
    const booking = this.find(id);
    if (!booking) return this.fail(404, 'Booking not found');
    if (!this.payable(booking)) return this.fail(409, 'Not allowed for this booking any more');
    if (isPaid !== !!booking.paidAt) {
      Object.assign(booking, isPaid ? { paidAt: new Date().toISOString(), paidByName: EMPLOYEE } : { paidAt: undefined, paidByName: undefined });
    }
    return reply(null);
  }

  private find(id: number) {
    return this.db.bookings.find((b) => b.id === id);
  }

  private payable(booking: MockBooking) {
    return booking.method === PaymentMethod.Salon && (booking.status === BookingStatus.Confirmed || booking.status === BookingStatus.Completed);
  }

  /** The chosen items priced, or the refusal for the first one that cannot be booked. */
  private basket(branchId: number, items: BookingItemRef[]) {
    const options: MockLine[] = [];
    const serviceIds: number[] = [];
    let offers = 0;
    for (const [index, item] of items.entries()) {
      const bundle =
        item.itemType === BookingItemType.Package
          ? this.db.packages.find((p) => p.id === item.id && p.branchId === branchId && p.isActive)
          : item.itemType === BookingItemType.Offer
            ? this.db.offers.find((o) => o.id === item.id && o.branchId === branchId && !o.stoppedAt && (o.maxBookings === null || o.bookingsCount < o.maxBookings))
            : this.db.services.find((s) => s.id === item.id);
      const ids = bundle ? ('serviceIds' in bundle ? bundle.serviceIds : [bundle.id]) : [];
      if (item.itemType === BookingItemType.Offer) offers++;
      if (!bundle || !this.db.allActive(branchId, ids) || ids.some((id) => serviceIds.includes(id)) || offers > 1 || index >= BOOKING_ITEMS_MAX) {
        return { errors: { [`Items[${index}]`]: 'This item cannot be booked' } };
      }
      serviceIds.push(...ids);
      const { originalPrice, durationMinutes } = this.db.bundle(branchId, ids);
      options.push({ nameAr: bundle.nameAr, nameEn: bundle.nameEn, durationMinutes, price: 'price' in bundle ? bundle.price : originalPrice });
    }
    if (!items.length) return { errors: { Items: 'Choose at least one service' } };
    return {
      lines: options,
      serviceIds,
      durationMinutes: options.reduce((sum, line) => sum + line.durationMinutes, 0),
      totalPrice: options.reduce((sum, line) => sum + line.price, 0),
    };
  }

  /** Every half hour of today's opening hours that has not started yet. */
  private todaySlots(branchId: number, durationMinutes: number) {
    const today = cairoToday();
    const now = salonWallTime(new Date());
    const hours = this.db.branch(branchId)?.workingHours.find((day) => day.dayOfWeek === new Date(`${today}T00:00:00Z`).getUTCDay());
    if (!hours?.isOpen || !hours.openTime || !hours.closeTime) return [];
    const open = `${today}T${hours.openTime}:00`;
    // Closing at or before opening means after midnight.
    const sameDay = `${today}T${hours.closeTime}:00`;
    const close = sameDay > open ? sameDay : later(sameDay, 24 * 60);
    const slots = [];
    for (let index = 0, startAt = open; later(startAt, durationMinutes) <= close; index++, startAt = later(open, index * SLOT_MINUTES)) {
      if (startAt <= now) continue;
      const free = this.db.barbers.some((b) => b.branchId === branchId && b.isActive && !OFF_TODAY.includes(b.id) && !this.busy(b.id, startAt, durationMinutes));
      // Every seventh is taken, so a booked time can be seen.
      slots.push({ startAt, endAt: later(startAt, durationMinutes), isAvailable: free && index % 7 !== 3 });
    }
    return slots;
  }

  private busy(barberId: number, startAt: string, durationMinutes: number) {
    const begins = Date.parse(salonInstant(startAt));
    const ends = begins + durationMinutes * 60_000;
    return this.db.bookings.some(
      (b) => b.barberId === barberId && b.status === BookingStatus.Confirmed && Date.parse(b.startAt) < ends && Date.parse(bookingEnd(b.startAt, this.durationOf(b))) > begins,
    );
  }

  private durationOf(booking: MockBooking) {
    return this.db.lines(booking).reduce((sum, line) => sum + line.durationMinutes, 0);
  }

  /** Confirmed and not over yet. */
  private upcoming(booking: MockBooking) {
    return booking.status === BookingStatus.Confirmed && bookingEnd(booking.startAt, this.durationOf(booking)) > new Date().toISOString();
  }

  private change(id: number, action: 'canStart' | 'canComplete' | 'canNoShow' | 'canCancel' | 'canReassign', patch: Partial<MockBooking>) {
    const booking = this.find(id);
    if (!booking) return this.fail(404, 'Booking not found');
    if (!this.allowed(booking, action)) return this.fail(409, 'Not allowed for this booking any more');
    Object.assign(booking, patch);
    return reply(null);
  }

  private allowed(booking: MockBooking, action: 'canStart' | 'canComplete' | 'canNoShow' | 'canCancel' | 'canReassign') {
    if (booking.status !== BookingStatus.Confirmed) return false;
    const now = Date.now();
    const begins = new Date(booking.startAt).getTime();
    const ended = bookingEnd(booking.startAt, this.durationOf(booking)) <= new Date(now).toISOString();
    const started = booking.isInProgress;
    // Money taken at the salon has to be undone before the booking can be.
    if (booking.paidAt && (action === 'canCancel' || action === 'canNoShow')) return false;
    return {
      canStart: !started && now >= begins - START_EARLY_MS && !ended,
      canComplete: started || begins <= now,
      canNoShow: !started && begins <= now,
      canCancel: !ended,
      canReassign: !ended,
    }[action];
  }
}
