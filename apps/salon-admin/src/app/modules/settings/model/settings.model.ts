export enum PointsDiscountLimit {
  None = 0,
  Percent = 1,
  Fixed = 2,
}

export enum PointsExpiry {
  Never = 0,
  After6Months = 1,
  After12Months = 2,
}

export const BOOKING_WINDOW_DAYS = [1, 7, 14, 30] as const;
export const REMINDER_MINUTES = [60, 120, 1440, 1560] as const;

export interface CancelReason {
  /** Null for a reason not saved yet. */
  id: number | null;
  nameAr: string;
  nameEn: string;
}

export interface SettingsData {
  bookingWindowDays: number;
  minimumNoticeMinutes: number;
  slotMinutes: number;
  bufferMinutes: number;
  /** Set by the platform; shown, never sent. */
  cancellationCutoffMinutes: number;
  noShowFeePercent: number;
  pointsEnabled: boolean;
  pointsEarnAmount: number;
  pointsValuePerTen: number;
  pointsMinToRedeem: number;
  pointsDiscountLimit: PointsDiscountLimit;
  pointsDiscountLimitValue: number | null;
  pointsExpiry: PointsExpiry;
  reminderMinutesBefore: number;
  reviewRequestDelayMinutes: number;
  cancelReasons: CancelReason[];
  noShowAlertEnabled: boolean;
  noShowAlertThreshold: number;
  cardEnabled: boolean;
  walletEnabled: boolean;
  updatedAt: string | null;
}

export type SettingsPayload = Omit<SettingsData, 'cancellationCutoffMinutes' | 'updatedAt'>;

export interface Policies {
  termsAr: string | null;
  termsEn: string | null;
  privacyPolicyAr: string | null;
  privacyPolicyEn: string | null;
}

export const POLICY_FIELDS = ['termsAr', 'termsEn', 'privacyPolicyAr', 'privacyPolicyEn'] as const;

export const SETTINGS_LIMITS = {
  minimumNoticeMinutes: [0, 1440],
  slotMinutes: [5, 120],
  bufferMinutes: [0, 120],
  noShowFeePercent: [0, 100],
  pointsMinToRedeem: [0, 100_000],
  reviewRequestDelayMinutes: [0, 1440],
  noShowAlertThreshold: [1, 100],
} as const;

export const REASONS_MAX = 10;
export const REASON_NAME_MAX = 50;
