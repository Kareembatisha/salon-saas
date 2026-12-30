import { PageQuery } from '@shared/core/list/list-service';

/** GET /chairs → data[]. There is one chair type, so none is carried. */
export interface Chair {
  id: number;
  branchId: number;
  branchNameAr: string;
  branchNameEn: string;
  /** Free text such as R1, unique inside its branch. */
  name: string;
  /** Inactive chairs take no new bookings. */
  isActive: boolean;
}

export interface ChairsQuery extends PageQuery {
  branchId?: number;
  isActive?: boolean;
}

/** POST /chairs. A new chair is always active. */
export interface CreateChairPayload {
  branchId: number;
  name: string;
}

export const CHAIR_NAME_MAX_LENGTH = 50;
