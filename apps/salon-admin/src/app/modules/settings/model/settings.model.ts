export const BOOKING_WINDOW_DAYS = [1] as const;

export interface SettingsData {
  bookingWindowDays: number;
  minimumNoticeMinutes: number;
  slotMinutes: number;
  bufferMinutes: number;
  /** Never more than the minimum notice. */
  cancellationCutoffMinutes: number;
  noShowFeePercent: number;
  noShowAlertEnabled: boolean;
  noShowAlertThreshold: number;
  updatedAt: string | null;
}

export type SettingsPayload = Omit<SettingsData, 'updatedAt'>;

export const SETTINGS_LIMITS = {
  minimumNoticeMinutes: [0, 1440],
  slotMinutes: [5, 120],
  bufferMinutes: [0, 120],
  cancellationCutoffMinutes: [0, 1440],
  noShowFeePercent: [0, 100],
  noShowAlertThreshold: [1, 100],
} as const;
