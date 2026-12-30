import { AbstractControl, FormArray, FormControl, FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { notBlank } from '@shared/validators/form-error';
import { ADDRESS_MAX_LENGTH, BranchPayload, NAME_MAX_LENGTH } from '../model/branch.model';
import { WEEK, shortTime } from './branch-hours';

const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));

/** Both times, at least an hour, and past midnight only up to 06:00. */
export const workingHour: ValidatorFn = (control: AbstractControl) => {
  const { isOpen, openTime, closeTime } = control.getRawValue();
  if (!isOpen) return null;
  if (!openTime || !closeTime) return { requiredTimes: true };
  const open = minutes(openTime);
  let close = minutes(closeTime);
  if (close <= open) {
    if (close > 360) return { overnightClose: true };
    close += 1440;
  }
  return close - open >= 60 ? null : { minimumDuration: true };
};

export const webUrl: ValidatorFn = (control) => {
  const value = String(control.value ?? '').trim();
  return !value || /^https?:\/\/\S+\.\S+/i.test(value) ? null : { url: true };
};

export type BranchForm = ReturnType<typeof createBranchForm>;

export function createBranchForm(branch?: BranchPayload) {
  const text = (value: string | undefined, max: number) =>
    new FormControl(value ?? '', { nonNullable: true, validators: [Validators.required, notBlank, Validators.maxLength(max)] });
  return new FormGroup({
    nameAr: text(branch?.nameAr, NAME_MAX_LENGTH),
    nameEn: text(branch?.nameEn, NAME_MAX_LENGTH),
    address: text(branch?.address, ADDRESS_MAX_LENGTH),
    phone: new FormControl(branch?.phone ?? '', { nonNullable: true, validators: [Validators.required] }),
    mapUrl: new FormControl(branch?.mapUrl ?? '', { nonNullable: true, validators: [webUrl] }),
    workingHours: new FormArray(
      WEEK.map((day) => {
        const hour = branch?.workingHours.find((item) => item.dayOfWeek === day);
        return new FormGroup(
          {
            dayOfWeek: new FormControl(day, { nonNullable: true }),
            isOpen: new FormControl(hour?.isOpen ?? false, { nonNullable: true }),
            openTime: new FormControl(shortTime(hour?.openTime ?? '10:00'), { nonNullable: true }),
            closeTime: new FormControl(shortTime(hour?.closeTime ?? '23:00'), { nonNullable: true }),
          },
          { validators: workingHour },
        );
      }),
    ),
  });
}

/** Trimmed, and a closed day carries no times. */
export function toBranchPayload(form: BranchForm): BranchPayload {
  const value = form.getRawValue();
  return {
    nameAr: value.nameAr.trim(),
    nameEn: value.nameEn.trim(),
    address: value.address.trim(),
    phone: value.phone,
    mapUrl: value.mapUrl.trim() || null,
    workingHours: value.workingHours.map((hour) => ({
      ...hour,
      openTime: hour.isOpen ? hour.openTime : null,
      closeTime: hour.isOpen ? hour.closeTime : null,
    })),
  };
}
