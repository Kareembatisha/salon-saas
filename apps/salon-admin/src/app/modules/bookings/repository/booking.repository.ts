import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '@shared/model/api-response.model';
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

export interface BookingRepository {
  list(query: BookingsQuery): Observable<ApiResponse<BookingListItem[]>>;
  byId(id: number): Observable<ApiResponse<BookingDetails>>;
  start(id: number): Observable<ApiResponse<null>>;
  complete(id: number): Observable<ApiResponse<null>>;
  noShow(id: number): Observable<ApiResponse<null>>;
  /** The salon's own words; the customer sees them. */
  cancel(id: number, reason: string): Observable<ApiResponse<null>>;
  reassign(id: number, barberId: number): Observable<ApiResponse<null>>;
  /** What can be booked in the branch. */
  options(branchId: number): Observable<ApiResponse<BookingOptions>>;
  /** Today's times only. */
  slots(request: SlotsRequest): Observable<ApiResponse<BookingSlots>>;
  barbers(request: BarbersRequest): Observable<ApiResponse<BookingBarbers>>;
  create(booking: NewBooking): Observable<ApiResponse<CreatedBooking>>;
  /** Records, or undoes, the money taken at the salon. */
  setPayment(id: number, isPaid: boolean): Observable<ApiResponse<null>>;
}

export const BOOKING_REPOSITORY = new InjectionToken<BookingRepository>('BOOKING_REPOSITORY');
