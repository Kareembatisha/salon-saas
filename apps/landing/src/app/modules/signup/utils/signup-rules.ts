import { AbstractControl, ValidationErrors } from '@angular/forms';
import { isEgyptianMobile, toLocalMobile } from '@shared/utils/egypt-phone';
import { SIGNUP } from '../../../content/landing.content';
import { SalonRequest } from '../model/salon-request.model';

export const notBlank = (control: AbstractControl<string>): ValidationErrors | null =>
  control.value.trim() ? null : { required: true };

export const egyptianMobile = (control: AbstractControl<string>): ValidationErrors | null =>
  isEgyptianMobile(toLocalMobile(control.value)) ? null : { phone: true };

export interface SignupValue {
  salonName: string;
  ownerName: string;
  phone: string;
  agree: boolean;
}

export function toSalonRequest(value: SignupValue): SalonRequest {
  return {
    salonName: value.salonName.trim(),
    ownerName: value.ownerName.trim(),
    countryCode: '+20',
    phoneNumber: toLocalMobile(value.phone),
    acceptTerms: value.agree,
  };
}

export function failureMessage(status: number): string {
  if (status === 409) return SIGNUP.failure.duplicate;
  return status === 429 ? SIGNUP.failure.tooMany : SIGNUP.failure.other;
}
