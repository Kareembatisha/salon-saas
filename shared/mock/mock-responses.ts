import { HttpErrorResponse } from '@angular/common/http';
import { InjectionToken, inject } from '@angular/core';
import { Observable, delay, mergeMap, of, throwError, timer } from 'rxjs';
import { ErrorNotifier } from '@shared/core/interceptors/error-notifier';
import { readStoredLanguage } from '@shared/core/i18n/stored-language';
import { ApiResponse, PaginationMeta } from '@shared/model/api-response.model';

export const MOCK_DELAY_MS = 300;

/** An app's Arabic for the English sentences its mocks refuse with. */
export const MOCK_MESSAGES = new InjectionToken<Readonly<Record<string, string>>>('MOCK_MESSAGES', {
  providedIn: 'root',
  factory: () => ({}),
});

export function reply<T>(data: T, meta: PaginationMeta | null = null): Observable<ApiResponse<T>> {
  return of({ status: true, statusCode: 200, message: '', data, meta, errors: null }).pipe(delay(MOCK_DELAY_MS));
}

/** One page of already filtered rows, with the counts the endpoint adds. */
export function replyPage<T>(
  rows: readonly T[],
  { pageNumber = 1, pageSize = 10 }: { pageNumber?: number; pageSize?: number },
  additionalData: Record<string, unknown> | null = null,
): Observable<ApiResponse<T[]>> {
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  return reply(rows.slice((pageNumber - 1) * pageSize, pageNumber * pageSize), {
    currentPage: pageNumber,
    pageSize,
    totalPages,
    totalCount: rows.length,
    hasPreviousPage: pageNumber > 1,
    hasNextPage: pageNumber < totalPages,
    additionalData,
  });
}

/**
 * Mock repositories skip the interceptors, so they report a failure the same way.
 * Call in a field initializer: it injects.
 */
export function mockFailure() {
  const notifier = inject(ErrorNotifier);
  const arabic = inject(MOCK_MESSAGES);
  return (status: number, message: string, errors: Record<string, string> | null = null, silent = false): Observable<never> =>
    timer(MOCK_DELAY_MS).pipe(
      mergeMap(() => {
        const error = new HttpErrorResponse({ status, error: inLanguage(message, errors, arabic) });
        if (!silent) notifier.report(error);
        return throwError(() => error);
      }),
    );
}

/** Case-insensitive "contains" over any of the fields; no term matches everything. */
export function matches(term: string | undefined, ...fields: (string | null | undefined)[]): boolean {
  const needle = term?.trim().toLowerCase();
  return !needle || fields.some((field) => field?.toLowerCase().includes(needle));
}

function inLanguage(message: string, errors: Record<string, string> | null, arabic: Readonly<Record<string, string>>) {
  if (readStoredLanguage() !== 'ar') return { message, errors };
  const say = (text: string) => arabic[text] ?? text;
  const fields = errors && Object.fromEntries(Object.entries(errors).map(([field, text]) => [field, say(text)]));
  return { message: say(message), errors: fields };
}
