import { ValidatorFn } from '@angular/forms';
import { DURATION, PERCENTAGE, PRICE_MAX } from '../model/service.model';

const isBlank = (value: unknown) => value === null || value === undefined || value === '';

export const duration: ValidatorFn = ({ value }) => {
  if (isBlank(value)) return { required: true };
  const minutes = Number(value);
  return Number.isInteger(minutes) && minutes >= DURATION.min && minutes <= DURATION.max && minutes % DURATION.step === 0
    ? null
    : { duration: true };
};

/** Above zero, at most two decimals. */
export const price: ValidatorFn = ({ value }) => {
  if (isBlank(value)) return { required: true };
  const amount = Number(value);
  return amount > 0 && amount <= PRICE_MAX && Math.abs(amount * 100 - Math.round(amount * 100)) < 1e-6 ? null : { price: true };
};

export const percentage: ValidatorFn = ({ value }) => {
  if (isBlank(value)) return { required: true };
  const amount = Number(value);
  return amount !== 0 && amount >= PERCENTAGE.min && amount <= PERCENTAGE.max ? null : { percentage: true };
};

/** Rounded to the pound, never below one. */
export const applyPercentage = (amount: number, change: number): number =>
  Math.max(1, Math.round((amount * (100 + change)) / 100 + 1e-9));
