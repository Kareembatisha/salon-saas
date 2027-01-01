import { AbstractControl, ValidationErrors } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { isEgyptianMobile, toLocalMobile } from '@shared/utils/egypt-phone';
import { SIGNUP } from '../../../content/landing.content';
import { SalonRequest, SalonRequestField } from '../model/salon-request.model';

export const notBlank = (control: AbstractControl<string>): ValidationErrors | null =>
  control.value.trim() ? null : { required: true };

export const egyptianMobile = (control: AbstractControl<string>): ValidationErrors | null =>
  isEgyptianMobile(toLocalMobile(control.value)) ? null : { phone: true };

export interface SignupValue {
  salonName: string;
  contactName: string;
  phone: string;
  area: string;
  agree: boolean;
}

export function toSalonRequest(value: SignupValue): SalonRequest {
  return {
    salonName: value.salonName.trim(),
    contactName: value.contactName.trim(),
    // The form already checked it is a mobile; the leading zero goes back on.
    phone: `0${toLocalMobile(value.phone)}`,
    area: value.area.trim(),
  };
}

const FIELDS: SalonRequestField[] = ['SalonName', 'ContactName', 'Phone', 'Area'];

/** What the server said under each field of a refused request, whatever its casing. */
export function fieldFailures(error: HttpErrorResponse): Partial<Record<SalonRequestField, string>> {
  const errors: Record<string, unknown> = error.error?.errors ?? {};
  const found: Partial<Record<SalonRequestField, string>> = {};
  for (const [name, value] of Object.entries(errors)) {
    const field = FIELDS.find((item) => item.toLowerCase() === name.toLowerCase());
    if (field) found[field] = [value].flat().join(' ');
  }
  return found;
}

/** The server words the limit itself; anything else gets a plain sentence. */
export function failureMessage(error: HttpErrorResponse): string {
  if (error.status !== 429) return SIGNUP.failure.other;
  const message = (error.error as { message?: unknown } | null)?.message;
  return typeof message === 'string' && message.trim() ? message : SIGNUP.failure.tooMany;
}
