import { PageQuery } from '@shared/core/list/list-service';

export enum RequestStatus {
  New = 0,
  Contacted = 1,
  /** A label only: it does not create a salon. */
  Joined = 2,
  Rejected = 3,
}

/** What a salon left on the landing page. */
export interface JoinRequest {
  id: number;
  salonName: string;
  contactName: string;
  phone: string;
  area: string;
  status: RequestStatus;
  createdAt: string;
}

export interface RequestsQuery extends PageQuery {
  status?: RequestStatus;
}
