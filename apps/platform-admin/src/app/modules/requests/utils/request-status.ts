import { StatusTone } from '@shared/components/status-badge/status-badge';
import { RequestStatus } from '../model/request.model';

export const REQUEST_STATUSES = [RequestStatus.New, RequestStatus.Contacted, RequestStatus.Joined, RequestStatus.Rejected] as const;

/** The list's `meta.additionalData` key that counts each state. */
export const REQUEST_COUNTS: Record<RequestStatus, string> = {
  [RequestStatus.New]: 'newCount',
  [RequestStatus.Contacted]: 'contactedCount',
  [RequestStatus.Joined]: 'joinedCount',
  [RequestStatus.Rejected]: 'rejectedCount',
};

export const REQUEST_TONES: Record<number, StatusTone> = {
  [RequestStatus.New]: 'warning',
  [RequestStatus.Contacted]: 'neutral',
  [RequestStatus.Joined]: 'success',
  [RequestStatus.Rejected]: 'danger',
};
