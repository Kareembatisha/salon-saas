import { Injectable, inject } from '@angular/core';
import { BadgeCountersService } from '../../overview/service/badge-counters.service';
import { tap } from 'rxjs';
import { ListService } from '@shared/core/list/list-service';
import { BarbersRequest, BookingListItem, BookingTab, BookingsQuery, NewBooking, SlotsRequest } from '../model/booking.model';
import { BOOKING_REPOSITORY } from '../repository/booking.repository';

@Injectable({ providedIn: 'root' })
export class BookingsService extends ListService<BookingListItem, BookingsQuery> {
  private readonly repository = inject(BOOKING_REPOSITORY);
  private readonly badges = inject(BadgeCountersService);

  protected fetch(query: BookingsQuery) {
    return this.repository.list(query);
  }

  /** Today's bookings of a branch that match a name, to see whether one was saved. */
  today(branchId: number, search: string) {
    return this.repository.list({ pageNumber: 1, pageSize: 50, tab: BookingTab.Today, branchId, search });
  }

  /** Only the count is wanted, so one row is asked for. */
  unpaidCount(branchId: number | undefined) {
    return this.repository.list({ pageNumber: 1, pageSize: 1, tab: BookingTab.All, branchId, completedUnpaid: true });
  }

  byId(id: number) {
    return this.repository.byId(id);
  }

  options(branchId: number) {
    return this.repository.options(branchId);
  }

  slots(request: SlotsRequest) {
    return this.repository.slots(request);
  }

  barbers(request: BarbersRequest) {
    return this.repository.barbers(request);
  }

  /** Raw, unlike the other writes: the page tells a taken time from a lost connection. */
  create(booking: NewBooking) {
    return this.repository.create(booking).pipe(tap(() => this.badges.refresh()));
  }

  setPayment(id: number, isPaid: boolean) {
    return this.mutate(
      this.repository.setPayment(id, isPaid).pipe(tap(() => this.badges.refresh())),
      isPaid ? 'BOOKINGS.PAYMENT_RECORDED' : 'BOOKINGS.PAYMENT_UNDONE',
    );
  }

  start(id: number) {
    return this.mutate(this.repository.start(id).pipe(tap(() => this.badges.refresh())), 'BOOKINGS.STARTED');
  }

  complete(id: number) {
    return this.mutate(this.repository.complete(id).pipe(tap(() => this.badges.refresh())), 'BOOKINGS.COMPLETED');
  }

  noShow(id: number) {
    return this.mutate(this.repository.noShow(id).pipe(tap(() => this.badges.refresh())), 'BOOKINGS.MARKED_NO_SHOW');
  }

  cancel(id: number, reason: string) {
    return this.mutate(this.repository.cancel(id, reason).pipe(tap(() => this.badges.refresh())), 'BOOKINGS.CANCELLED');
  }

  reassign(id: number, barberId: number) {
    return this.mutate(this.repository.reassign(id, barberId).pipe(tap(() => this.badges.refresh())), 'BOOKINGS.REASSIGNED');
  }
}
