import { StatusTone } from '@shared/components/status-badge/status-badge';
import { SalonSetup, SalonStatus, SLUG_MAX_LENGTH } from '../model/salon.model';

export const SALON_TONES: Record<number, StatusTone> = {
  [SalonStatus.Active]: 'success',
  [SalonStatus.Suspended]: 'danger',
};

export const SETUP_STEPS = ['hasBranch', 'hasChair', 'hasBarber', 'hasService'] as const satisfies readonly (keyof SalonSetup)[];

/** Lower-case English letters, digits and single dashes. */
export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** A link suggested from the English name. */
export const slugFrom = (name: string): string =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, SLUG_MAX_LENGTH)
    .replace(/^-+|-+$/g, '');

/** Where a salon's public page will be. */
export const publicLink = (slug: string): string => `kursi.app/${slug}`;
