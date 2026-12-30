import { Injectable, inject } from '@angular/core';
import { cairoToday } from '@shared/utils/date';
import { MockBarber, MockDb } from '../../../mock/db';
import { BookingStatus } from '../../bookings/model/booking.model';
import { cairoNow } from '../../branches/utils/branch-hours';
import { matches, mockFailure, reply, replyPage } from '@shared/mock/mock-responses';
import { BarberDayStatus, BarberPayload, BarberWorkingDay, BarbersQuery, TimeOffPayload } from '../model/barber.model';
import { BarberRepository } from './barber.repository';

@Injectable({ providedIn: 'root' })
export class BarberMockRepository implements BarberRepository {
  private readonly db = inject(MockDb);
  private readonly fail = mockFailure();

  list(query: BarbersQuery) {
    const rows = this.db.barbers
      .filter((b) => (query.branchId === undefined || b.branchId === query.branchId) && (query.isActive === undefined || b.isActive === query.isActive))
      .filter((b) => matches(query.search, b.fullName, b.phone))
      .map((b) => this.row(b));
    return replyPage(rows, query);
  }

  byId(id: number) {
    const barber = this.find(id);
    return barber ? reply({ ...this.row(barber), workingHours: barber.workingHours }) : this.fail(404, 'Barber not found');
  }

  create({ image, removeImage, ...payload }: BarberPayload) {
    const id = this.db.nextId();
    this.db.barbers.push({ ...payload, id, isActive: true, imageUrl: image ? URL.createObjectURL(image) : null, workingHours: [], upcoming: 0 });
    return reply(id);
  }

  update(id: number, { image, removeImage, ...payload }: BarberPayload) {
    const barber = this.find(id);
    if (!barber) return this.fail(404, 'Barber not found');
    Object.assign(barber, payload);
    if (image) barber.imageUrl = URL.createObjectURL(image);
    else if (removeImage) barber.imageUrl = null;
    return reply(null);
  }

  toggleStatus(id: number) {
    const barber = this.find(id);
    if (!barber) return this.fail(404, 'Barber not found');
    barber.isActive = !barber.isActive;
    return reply(null);
  }

  delete(ids: number[]) {
    if (this.db.barbers.some((b) => ids.includes(b.id) && b.upcoming > 0)) return this.fail(409, 'This barber has upcoming bookings');
    this.db.barbers = this.db.barbers.filter((b) => !ids.includes(b.id));
    return reply(null);
  }

  setWorkingHours(id: number, days: BarberWorkingDay[]) {
    const barber = this.find(id);
    if (!barber) return this.fail(404, 'Barber not found');
    barber.workingHours = days;
    return reply(null);
  }

  scheduleToday(branchId: number) {
    const today = cairoToday();
    const weekday = new Date(`${today}T00:00:00Z`).getUTCDay();
    return reply(
      this.db.barbers
        .filter((b) => b.branchId === branchId && b.isActive)
        .map((b) => ({
          barberId: b.id,
          fullName: b.fullName,
          imageUrl: b.imageUrl,
          upcomingBookingsCount: b.upcoming,
          status: this.db.timeOff.some((t) => t.barberId === b.id && t.fromDate <= today && today <= t.toDate)
            ? BarberDayStatus.OnLeave
            : b.workingHours.some((d) => d.dayOfWeek === weekday && !d.isWorking)
              ? BarberDayStatus.DayOff
              : BarberDayStatus.Working,
        })),
    );
  }

  timeOff(id: number) {
    return reply(this.db.timeOff.filter((t) => t.barberId === id));
  }

  addTimeOff(barberId: number, payload: TimeOffPayload) {
    if (this.bookedDuring(barberId, payload)) return this.fail(409, 'This barber has bookings in that time. Move or cancel them first.');
    const id = this.db.nextId();
    this.db.timeOff.push({ ...payload, id, barberId });
    return reply(id);
  }

  deleteTimeOff(ids: number[]) {
    this.db.timeOff = this.db.timeOff.filter((t) => !ids.includes(t.id));
    return reply(null);
  }

  /** An upcoming booking the leave would leave without a barber. */
  private bookedDuring(barberId: number, { fromDate, toDate, startTime, endTime }: TimeOffPayload): boolean {
    return this.db.bookings.some((booking) => {
      const start = new Date(booking.startAt);
      if (booking.barberId !== barberId || start.getTime() < Date.now()) return false;
      if (booking.status !== BookingStatus.Confirmed && booking.status !== BookingStatus.AwaitingPayment) return false;
      const day = cairoToday(start);
      if (day < fromDate || day > toDate) return false;
      const { time } = cairoNow(start);
      return !startTime || !endTime || (time >= startTime.slice(0, 5) && time < endTime.slice(0, 5));
    });
  }

  private find(id: number) {
    return this.db.barbers.find((b) => b.id === id);
  }

  private row({ workingHours, upcoming, ...barber }: MockBarber) {
    const branch = this.db.branch(barber.branchId);
    return { ...barber, branchNameAr: branch?.nameAr ?? '', branchNameEn: branch?.nameEn ?? '' };
  }
}
