import { SalonStatus } from '../../salons/model/salon.model';

const GROUPS = [
  { key: 'ACTIVE', tone: 'success', statuses: [SalonStatus.Active] },
  { key: 'TRIAL', tone: 'primary', statuses: [SalonStatus.Trial] },
  { key: 'PENDING', tone: 'muted', statuses: [SalonStatus.Pending] },
  { key: 'STOPPED', tone: 'danger', statuses: [SalonStatus.Grace, SalonStatus.Suspended] },
] as const;

/** The home page's four parts. Refused requests are not salons, so they are left out. */
export function statusGroups(counts: readonly { status: SalonStatus; count: number }[]) {
  return GROUPS.map(({ key, tone, statuses }) => ({
    key,
    tone,
    count: counts.filter((item) => (statuses as readonly SalonStatus[]).includes(item.status)).reduce((sum, item) => sum + item.count, 0),
  }));
}

/** The latest value and how far it moved from the one before; null without one to compare to. */
export function lastAndChange(values: readonly number[]): { value: number; previous: number | null; percent: number | null } {
  const value = values.at(-1) ?? 0;
  const previous = values.at(-2) ?? null;
  return { value, previous, percent: previous ? Math.round(((value - previous) / previous) * 100) : null };
}
