import { ValidatorFn } from '@angular/forms';

export const PASSWORD_RULES = [
  { key: 'LENGTH', test: (value: string) => value.length >= 8 },
  { key: 'UPPER', test: (value: string) => /[A-Z]/.test(value) },
  { key: 'LOWER', test: (value: string) => /[a-z]/.test(value) },
  { key: 'NUMBER', test: (value: string) => /\d/.test(value) },
  { key: 'SYMBOL', test: (value: string) => /[^A-Za-z0-9]/.test(value) },
] as const;

/** Every rule must pass; an empty value is left to `required`. */
export const strongPassword: ValidatorFn = (control) =>
  !control.value || PASSWORD_RULES.every((rule) => rule.test(control.value)) ? null : { password: true };

const passed = (value: string) => PASSWORD_RULES.filter((rule) => rule.test(value)).length;

/** How many rules pass, as a word for the meter. */
export function strength(value: string): 'WEAK' | 'MEDIUM' | 'GOOD' | 'STRONG' {
  const count = passed(value);
  if (count <= 1) return 'WEAK';
  if (count <= 3) return 'MEDIUM';
  return count === PASSWORD_RULES.length ? 'STRONG' : 'GOOD';
}

/** Filled bars out of four; none while nothing is typed. */
export const strengthLevel = (value: string): number => Math.ceil((passed(value) / PASSWORD_RULES.length) * 4);
