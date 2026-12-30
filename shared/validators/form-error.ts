import { AbstractControl, ValidatorFn } from '@angular/forms';

/** The translation key to show under a control, once the user has tried to submit or left it. */
export function errorKey(control: AbstractControl, submitted: boolean): string {
  if (!control.errors || !(submitted || control.touched)) return '';
  const [first] = Object.keys(control.errors);
  return `VALIDATION.${first}`;
}

/** Spaces alone are not a value. */
export const notBlank: ValidatorFn = (control) =>
  typeof control.value === 'string' && !control.value.trim() ? { required: true } : null;
