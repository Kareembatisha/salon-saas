import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_CONFIG } from '@shared/core/http/api-config';
import { ApiResponse } from '@shared/model/api-response.model';
import { toParams } from '@shared/utils/query';
import { map } from 'rxjs';
import {
  BarbersRequest,
  BookingBarbers,
  BookingDetails,
  BookingListItem,
  BookingOptions,
  BookingSlots,
  BookingsQuery,
  CreatedBooking,
  NewBooking,
  SlotsRequest,
} from '../model/booking.model';
import { salonInstant, utcInstant } from '../utils/booking-time';
import { BookingRepository } from './booking.repository';

@Injectable({ providedIn: 'root' })
export class BookingApiRepository implements BookingRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_CONFIG).apiUrl}/bookings`;

  list(query: BookingsQuery) {
    return this.http
      .get<ApiResponse<BookingListItem[]>>(this.url, { params: toParams(query) })
      .pipe(map((response) => ({ ...response, data: response.data?.map((row) => ({ ...row, startAt: salonInstant(row.startAt) })) ?? null })));
  }

  byId(id: number) {
    return this.http.get<ApiResponse<BookingDetails>>(`${this.url}/${id}`).pipe(
      map((response) => {
        const booking = response.data;
        if (!booking) return response;
        const { paidAt } = booking.payment;
        return { ...response, data: { ...booking, startAt: salonInstant(booking.startAt), payment: { ...booking.payment, paidAt: paidAt && utcInstant(paidAt) } } };
      }),
    );
  }

  start(id: number) {
    return this.http.patch<ApiResponse<null>>(`${this.url}/${id}/start`, null);
  }

  complete(id: number) {
    return this.http.patch<ApiResponse<null>>(`${this.url}/${id}/complete`, null);
  }

  noShow(id: number) {
    return this.http.patch<ApiResponse<null>>(`${this.url}/${id}/no-show`, null);
  }

  cancel(id: number, reason: string) {
    return this.http.patch<ApiResponse<null>>(`${this.url}/${id}/cancel`, { reason });
  }

  reassign(id: number, barberId: number) {
    return this.http.patch<ApiResponse<null>>(`${this.url}/${id}/barber`, { barberId });
  }

  options(branchId: number) {
    return this.http.get<ApiResponse<BookingOptions>>(`${this.url}/options`, { params: { branchId } });
  }

  slots(request: SlotsRequest) {
    return this.http.post<ApiResponse<BookingSlots>>(`${this.url}/slots`, request);
  }

  barbers(request: BarbersRequest) {
    return this.http.post<ApiResponse<BookingBarbers>>(`${this.url}/barbers`, request);
  }

  create(booking: NewBooking) {
    return this.http.post<ApiResponse<CreatedBooking>>(this.url, booking);
  }

  setPayment(id: number, isPaid: boolean) {
    return this.http.patch<ApiResponse<null>>(`${this.url}/${id}/payment`, { isPaid });
  }
}
