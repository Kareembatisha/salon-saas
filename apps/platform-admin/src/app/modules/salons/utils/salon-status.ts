import { StatusTone } from '@shared/components/status-badge/status-badge';
import { SalonStatus } from '../model/salon.model';

const TONES: Record<SalonStatus, StatusTone> = {
  [SalonStatus.Pending]: 'warning',
  [SalonStatus.Trial]: 'neutral',
  [SalonStatus.Active]: 'success',
  [SalonStatus.Grace]: 'warning',
  [SalonStatus.Suspended]: 'danger',
  [SalonStatus.Rejected]: 'danger',
};

export const salonTone = (status: SalonStatus): StatusTone => TONES[status];
export const salonStatusKey = (status: SalonStatus): string => `SALONS.STATUS_${status}`;

/** The name of each status' count in the list's `meta.additionalData`. */
export const SALON_COUNTS: Record<SalonStatus, string> = {
  [SalonStatus.Pending]: 'pendingCount',
  [SalonStatus.Trial]: 'trialCount',
  [SalonStatus.Active]: 'activeCount',
  [SalonStatus.Grace]: 'graceCount',
  [SalonStatus.Suspended]: 'suspendedCount',
  [SalonStatus.Rejected]: 'rejectedCount',
};

export type SalonAction = 'approve' | 'reject' | 'suspend' | 'reactivate' | 'freeMonths';

const RUNNING: readonly SalonAction[] = ['freeMonths', 'suspend'];

/** What each state allows. The server refuses anything else with a 409. */
const ACTIONS: Record<SalonStatus, readonly SalonAction[]> = {
  [SalonStatus.Pending]: ['approve', 'reject'],
  [SalonStatus.Trial]: RUNNING,
  [SalonStatus.Active]: RUNNING,
  [SalonStatus.Grace]: RUNNING,
  [SalonStatus.Suspended]: ['reactivate'],
  [SalonStatus.Rejected]: [],
};

export const salonActions = (status: SalonStatus): readonly SalonAction[] => ACTIONS[status];
export const can = (status: SalonStatus, action: SalonAction): boolean => ACTIONS[status].includes(action);

/** The same day `months` later, or that month's last day when it is shorter. */
export function addMonths(iso: string, months: number): string {
  const date = new Date(iso);
  const day = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + months);
  const last = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
  date.setUTCDate(Math.min(day, last));
  return date.toISOString();
}

export const setupSteps = ['branch', 'workingHours', 'barbers', 'services', 'paymentLink'] as const;
