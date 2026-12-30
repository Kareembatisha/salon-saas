import { PageQuery } from '@shared/core/list/list-service';

export interface BarberListItem {
  id: number;
  branchId: number;
  branchNameAr: string;
  branchNameEn: string;
  fullName: string;
  phone: string;
  imageUrl: string | null;
  isActive: boolean;
}

/** Both times null: the branch's own hours. */
export interface BarberWorkingDay {
  dayOfWeek: number;
  isWorking: boolean;
  startTime: string | null;
  endTime: string | null;
}

export interface BarberDetails extends BarberListItem {
  workingHours: BarberWorkingDay[];
}

export interface BarbersQuery extends PageQuery {
  branchId?: number;
  isActive?: boolean;
}

/** Sent as multipart. */
export interface BarberPayload {
  branchId: number;
  fullName: string;
  phone: string;
  image: File | null;
  /** Edit only. */
  removeImage?: boolean;
}

export enum BarberDayStatus {
  Working = 0,
  DayOff = 1,
  OnLeave = 2,
}

/** GET /barbers/schedule-today. */
export interface BarberScheduleRow {
  barberId: number;
  fullName: string;
  imageUrl: string | null;
  status: BarberDayStatus;
  upcomingBookingsCount: number;
}

/** No times: the whole day. */
export interface TimeOffPayload {
  fromDate: string;
  toDate: string;
  startTime: string | null;
  endTime: string | null;
  reason: string | null;
}

export interface BarberTimeOff extends TimeOffPayload {
  id: number;
}

export const NAME_MAX_LENGTH = 100;
export const IMAGE_MAX_MB = 5;
