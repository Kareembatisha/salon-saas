import { Injectable, inject } from '@angular/core';
import { Observable, concatMap, from, map, of, switchMap, toArray } from 'rxjs';
import { ListService } from '@shared/core/list/list-service';
import { ApiResponse } from '@shared/model/api-response.model';
import { cairoToday } from '@shared/utils/date';
import { BarberListItem, BarberPayload, BarberWorkingDay, BarbersQuery, TimeOffPayload } from '../model/barber.model';
import { BARBER_REPOSITORY } from '../repository/barber.repository';
import { isDefaultWeek } from '../utils/barber-week';

@Injectable({ providedIn: 'root' })
export class BarbersService extends ListService<BarberListItem, BarbersQuery> {
  private readonly repository = inject(BARBER_REPOSITORY);

  protected fetch(query: BarbersQuery) {
    return this.repository.list(query);
  }

  byId(id: number) {
    return this.repository.byId(id);
  }

  /** The hours are their own endpoint; a new barber at branch hours needs no second call. */
  save(id: number | null, payload: BarberPayload, week: BarberWorkingDay[]) {
    const saved: Observable<ApiResponse<unknown>> =
      id === null
        ? this.repository
            .create(payload)
            .pipe(switchMap((res) => (res.data && !isDefaultWeek(week) ? this.repository.setWorkingHours(res.data, week) : of(res))))
        : this.repository.update(id, payload).pipe(switchMap(() => this.repository.setWorkingHours(id, week)));
    return this.mutate(saved, id === null ? 'BARBERS.CREATED' : 'BARBERS.UPDATED');
  }

  toggleStatus(barber: BarberListItem) {
    return this.mutate(this.repository.toggleStatus(barber.id), barber.isActive ? 'BARBERS.DEACTIVATED' : 'BARBERS.ACTIVATED');
  }

  delete(id: number) {
    return this.deleteMany([id]);
  }

  deleteMany(ids: number[]) {
    return this.mutate(this.repository.delete(ids), 'BARBERS.DELETED', true);
  }

  today(branchId: number) {
    return this.repository.scheduleToday(branchId).pipe(map((res) => res.data ?? []));
  }

  leaves(barberId: number) {
    return this.repository.timeOff(barberId).pipe(map((res) => res.data ?? []));
  }

  addTimeOff(barberId: number, payload: TimeOffPayload) {
    return this.repository.addTimeOff(barberId, payload);
  }

  deleteTimeOff(id: number) {
    return this.repository.deleteTimeOff([id]);
  }

  markAbsent(barberId: number) {
    const day = cairoToday();
    return this.repository.addTimeOff(barberId, { fromDate: day, toDate: day, startTime: null, endTime: null, reason: null });
  }

  /**
   * Removes the leave that is today only. False when today falls inside a longer
   * leave: removing that would cancel the other days too.
   */
  markPresent(barberId: number) {
    const day = cairoToday();
    return this.repository.timeOff(barberId).pipe(
      switchMap(({ data }) => {
        const todayOnly = (data ?? []).filter((t) => t.fromDate === day && t.toDate === day);
        if (!todayOnly.length) return of(false);
        return from([todayOnly.map((t) => t.id)]).pipe(
          concatMap((ids) => this.repository.deleteTimeOff(ids)),
          toArray(),
          map(() => true),
        );
      }),
    );
  }
}
