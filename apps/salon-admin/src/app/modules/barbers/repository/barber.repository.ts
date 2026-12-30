import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '@shared/model/api-response.model';
import { BarberDetails, BarberListItem, BarberPayload, BarberScheduleRow, BarberTimeOff, BarberWorkingDay, BarbersQuery, TimeOffPayload } from '../model/barber.model';

export interface BarberRepository {
  list(query: BarbersQuery): Observable<ApiResponse<BarberListItem[]>>;
  byId(id: number): Observable<ApiResponse<BarberDetails>>;
  create(payload: BarberPayload): Observable<ApiResponse<number>>;
  update(id: number, payload: BarberPayload): Observable<ApiResponse<null>>;
  toggleStatus(id: number): Observable<ApiResponse<null>>;
  delete(ids: number[]): Observable<ApiResponse<null>>;
  setWorkingHours(id: number, days: BarberWorkingDay[]): Observable<ApiResponse<null>>;
  scheduleToday(branchId: number): Observable<ApiResponse<BarberScheduleRow[]>>;
  timeOff(id: number): Observable<ApiResponse<BarberTimeOff[]>>;
  addTimeOff(id: number, payload: TimeOffPayload): Observable<ApiResponse<number>>;
  deleteTimeOff(ids: number[]): Observable<ApiResponse<null>>;
}

export const BARBER_REPOSITORY = new InjectionToken<BarberRepository>('BARBER_REPOSITORY');
