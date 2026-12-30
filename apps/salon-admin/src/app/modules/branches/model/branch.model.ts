import { PageQuery } from '@shared/core/list/list-service';

/** GET /branches → data[]. */
export interface BranchListItem {
  id: number;
  nameAr: string;
  nameEn: string;
  address: string;
  phone: string;
  isVisible: boolean;
  barbersCount: number;
  chairsCount: number;
}

export interface BranchesQuery extends PageQuery {
  isVisible?: boolean;
}

/** 0 = Sunday … 6 = Saturday. Times are `HH:mm` (the API may add seconds). */
export interface WorkingHour {
  dayOfWeek: number;
  isOpen: boolean;
  openTime: string | null;
  closeTime: string | null;
}

/** POST / PUT /branches. */
export interface BranchPayload {
  nameAr: string;
  nameEn: string;
  address: string;
  mapUrl: string | null;
  phone: string;
  workingHours: WorkingHour[];
}

export interface BranchDetails extends BranchPayload {
  id: number;
  isVisible: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export const NAME_MAX_LENGTH = 100;
export const ADDRESS_MAX_LENGTH = 250;
