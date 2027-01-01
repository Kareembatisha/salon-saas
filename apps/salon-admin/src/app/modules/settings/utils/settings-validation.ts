import { SETTINGS_LIMITS, SettingsData } from '../model/settings.model';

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
  for (const [field, [min, max]] of Object.entries(SETTINGS_LIMITS)) {
    if (field !== 'noShowAlertThreshold' || draft.noShowAlertEnabled) range(field as keyof SettingsData, min, max);
  }
  if (!errors['minimumNoticeMinutes'] && !errors['cancellationCutoffMinutes'] && draft.cancellationCutoffMinutes > draft.minimumNoticeMinutes) {
    errors['cancellationCutoffMinutes'] = { key: 'CUTOFF_ABOVE_NOTICE', params: { max: draft.minimumNoticeMinutes } };
  }
  return errors;
}
