import { HttpParams } from '@angular/common/http';

export type QueryValue = string | number | boolean | null | undefined | readonly (string | number)[];

/** Drops what is not set. `0` and `false` are real values and are sent. Arrays repeat the key. */
export function toParams(query: object): HttpParams {
  let params = new HttpParams();
  for (const [key, value] of Object.entries(query) as [string, QueryValue][]) {
    if (value === undefined || value === null || value === '') continue;
    for (const item of Array.isArray(value) ? value : [value]) params = params.append(key, String(item));
  }
  return params;
}
