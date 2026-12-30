import { Signal, computed } from '@angular/core';
import { SelectOption } from '@shared/components/select-field/select-field';
import { translations } from '@shared/core/i18n/translations';

/** Active / inactive, the filter most lists share. Call in a field initializer. */
export function statusOptions(): Signal<SelectOption[]> {
  const t = translations();
  return computed(() => [
    { value: 'active', label: t('COMMON.ACTIVE') },
    { value: 'inactive', label: t('COMMON.INACTIVE') },
  ]);
}
