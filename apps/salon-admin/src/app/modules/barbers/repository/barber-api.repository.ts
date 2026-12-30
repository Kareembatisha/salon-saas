import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_CONFIG } from '@shared/core/http/api-config';
import { ApiResponse } from '@shared/model/api-response.model';
import { toParams } from '@shared/utils/query';
import { BarberDetails, BarberListItem, BarberPayload, BarberScheduleRow, BarberTimeOff, BarberWorkingDay, BarbersQuery, TimeOffPayload } from '../model/barber.model';
import { toBarberFormData } from '../utils/barber-form-data';
import { BarberRepository } from './barber.repository';

@Injectable({ providedIn: 'root' })
export class BarberApiRepository implements BarberRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_CONFIG).apiUrl}/barbers`;

  list(query: BarbersQuery) {
    return this.http.get<ApiResponse<BarberListItem[]>>(this.url, { params: toParams(query) });
  }

  byId(id: number) {
    return this.http.get<ApiResponse<BarberDetails>>(`${this.url}/${id}`);
  }

  create(payload: BarberPayload) {
    return this.http.post<ApiResponse<number>>(this.url, toBarberFormData(payload));
  }

  update(id: number, payload: BarberPayload) {
    return this.http.put<ApiResponse<null>>(`${this.url}/${id}`, toBarberFormData(payload));
  }

  toggleStatus(id: number) {
    return this.http.patch<ApiResponse<null>>(`${this.url}/${id}/toggle-status`, null);
  }

  delete(ids: number[]) {
    return this.http.delete<ApiResponse<null>>(this.url, { body: { ids } });
  }

  setWorkingHours(id: number, days: BarberWorkingDay[]) {
    return this.http.put<ApiResponse<null>>(`${this.url}/${id}/working-hours`, { days });
  }

  scheduleToday(branchId: number) {
    return this.http.get<ApiResponse<BarberScheduleRow[]>>(`${this.url}/schedule-today`, { params: toParams({ branchId }) });
  }

  timeOff(id: number) {
    return this.http.get<ApiResponse<BarberTimeOff[]>>(`${this.url}/${id}/time-off`);
  }

  addTimeOff(id: number, payload: TimeOffPayload) {
    return this.http.post<ApiResponse<number>>(`${this.url}/${id}/time-off`, payload);
  }

  deleteTimeOff(ids: number[]) {
    return this.http.delete<ApiResponse<null>>(`${this.url}/time-off`, { body: { ids } });
  }
}
