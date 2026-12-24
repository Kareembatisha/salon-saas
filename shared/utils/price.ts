import { toLatinDigits } from './digits';

/** Keeps digits and one decimal point with at most two decimals. */
export function toPriceText(raw: string): string {
  const cleaned = toLatinDigits(raw)
    .replace(/[٫,]/g, '.')
    .replace(/[^\d.]/g, '');
  const [whole, ...rest] = cleaned.split('.');
  return rest.length ? `${whole}.${rest.join('').slice(0, 2)}` : whole;
}

export function parsePrice(text: string): number | null {
  const value = Number.parseFloat(text);
  return Number.isFinite(value) ? value : null;
}
