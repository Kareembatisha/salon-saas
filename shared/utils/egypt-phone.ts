import { toLatinDigits } from './digits';

const LOCAL_MOBILE = /^1[0125]\d{8}$/;

/** Any common way of writing an Egyptian mobile → the digits after +20 (max 10). */
export function toLocalMobile(raw: string): string {
  let digits = toLatinDigits(raw).replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  // Local mobiles start with 1, so a leading 20 can only be the country code.
  if (digits.startsWith('20')) digits = digits.slice(2);
  return digits.replace(/^0+/, '').slice(0, 10);
}

export function isEgyptianMobile(local: string): boolean {
  return LOCAL_MOBILE.test(local);
}
