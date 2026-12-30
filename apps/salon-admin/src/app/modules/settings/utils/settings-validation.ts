import { PointsDiscountLimit, REASON_NAME_MAX, REASONS_MAX, SETTINGS_LIMITS, SettingsData } from '../model/settings.model';

export interface FieldError {
  key: string;
  params?: Record<string, number>;
}

export type SettingsErrors = Record<string, FieldError>;

export function validateSettings(draft: SettingsData): SettingsErrors {
  const errors: SettingsErrors = {};
  const range = (field: keyof SettingsData, min: number, max: number) => {
    const value = draft[field] as number;
    if (!Number.isInteger(value) || value < min || value > max) errors[field] = { key: 'RANGE', params: { min, max } };
  };
  const positive = (field: keyof SettingsData) => {
    if (!((draft[field] as number) > 0)) errors[field] = { key: 'GREATER_THAN_ZERO' };
  };

  for (const [field, [min, max]] of Object.entries(SETTINGS_LIMITS)) {
    if (field !== 'noShowAlertThreshold' || draft.noShowAlertEnabled) range(field as keyof SettingsData, min, max);
  }
  if (!errors['minimumNoticeMinutes'] && draft.minimumNoticeMinutes < draft.cancellationCutoffMinutes) {
    errors['minimumNoticeMinutes'] = { key: 'NOTICE_BELOW_CUTOFF', params: { min: draft.cancellationCutoffMinutes } };
  }
  positive('pointsEarnAmount');
  positive('pointsValuePerTen');
  if (draft.pointsDiscountLimit === PointsDiscountLimit.Percent) range('pointsDiscountLimitValue', 1, 100);
  if (draft.pointsDiscountLimit === PointsDiscountLimit.Fixed) positive('pointsDiscountLimitValue');

  const reasons = draft.cancelReasons;
  if (!reasons.length || reasons.length > REASONS_MAX) {
    errors['cancelReasons'] = { key: 'REASONS_COUNT', params: { min: 1, max: REASONS_MAX } };
  } else if (reasons.some((r) => [r.nameAr, r.nameEn].some((name) => !name.trim() || name.trim().length > REASON_NAME_MAX))) {
    errors['cancelReasons'] = { key: 'REASON_NAME', params: { max: REASON_NAME_MAX } };
  } else if ((['nameAr', 'nameEn'] as const).some((f) => new Set(reasons.map((r) => r[f].trim().toLowerCase())).size < reasons.length)) {
    errors['cancelReasons'] = { key: 'REASONS_DUPLICATE' };
  }
  return errors;
}
