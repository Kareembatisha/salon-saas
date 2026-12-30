import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ApiErrors } from '@shared/model/api-response.model';
import { FeedbackService } from '../feedback/feedback.service';
import { retryAfterSeconds } from './retry-after';

/** Several widgets failing together should not stack the same message. */
const DEDUPE_MS = 3000;

/** Turns a failed request into one translated message. */
@Injectable({ providedIn: 'root' })
export class ErrorNotifier {
  private readonly feedback = inject(FeedbackService);
  private readonly translate = inject(TranslateService);
  private readonly shown = new Map<string, number>();

  /** `text` is a translation key, or a message the backend already localized. */
  warn(text: string, detail?: string): void {
    const id = `${text}|${detail ?? ''}`;
    const now = Date.now();
    if (now - (this.shown.get(id) ?? -DEDUPE_MS) < DEDUPE_MS) return;
    this.shown.set(id, now);
    this.feedback.warning(this.translate.instant(text), detail);
  }

  /** `inline` names the body fields the form shows itself. */
  report(error: HttpErrorResponse, inline: readonly string[] = []): void {
    const message = backendMessage(error);
    switch (error.status) {
      case 0:
        return this.warn(navigator.onLine ? 'ERRORS.NETWORK' : 'ERRORS.OFFLINE');
      case HttpStatusCode.BadRequest:
      case HttpStatusCode.UnprocessableEntity:
        return this.reportFields(error, message, inline);
      // 401 reaching this point is a refused sign-in: the backend says why.
      case HttpStatusCode.Unauthorized:
        return this.warn(message ?? 'ERRORS.UNKNOWN');
      // The backend explains a scope refusal ("works in branches outside your scope").
      case HttpStatusCode.Forbidden:
        return this.warn(message ?? 'ERRORS.FORBIDDEN');
      case HttpStatusCode.NotFound:
        return this.warn('ERRORS.NOT_FOUND');
      case HttpStatusCode.Conflict:
        return this.warn(message ?? 'ERRORS.CONFLICT');
      case HttpStatusCode.PayloadTooLarge:
        return this.warn('ERRORS.FILE_TOO_LARGE');
      case HttpStatusCode.UnsupportedMediaType:
        return this.warn('ERRORS.UNSUPPORTED_FILE_TYPE');
      case HttpStatusCode.TooManyRequests: {
        const seconds = retryAfterSeconds(error.headers.get('Retry-After'));
        const detail = seconds === null ? undefined : this.translate.instant('ERRORS.RETRY_AFTER', { seconds });
        return this.warn('ERRORS.RATE_LIMITED', detail);
      }
      default:
        return this.warn(error.status >= 500 ? 'ERRORS.SERVER' : (message ?? 'ERRORS.UNKNOWN'));
    }
  }

  private reportFields(error: HttpErrorResponse, message: string | null, inline: readonly string[]): void {
    const errors: ApiErrors = error.error?.errors ?? {};
    const fields = Object.entries(errors);
    if (!fields.length) return this.warn(message ?? 'ERRORS.VALIDATION');
    for (const [field, value] of fields) {
      if (inline.some((name) => sameField(name, field))) continue;
      const key = `VALIDATION_FIELDS.${field}`;
      const label = this.translate.instant(key);
      this.warn(label === key ? 'ERRORS.VALIDATION' : key, [value].flat().join(', '));
    }
  }
}

const sameField = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** What the backend said about one body field, whatever its casing; '' when nothing. */
export function fieldError(error: HttpErrorResponse, name: string): string {
  const errors: ApiErrors = error.error?.errors ?? {};
  const found = Object.entries(errors).find(([field]) => sameField(field, name));
  return found ? [found[1]].flat().join(', ') : '';
}

/** Only a real backend sentence: never an HTML error page or Angular's technical text. */
export function backendMessage(error: HttpErrorResponse): string | null {
  const message = (error.error as { message?: unknown } | null)?.message;
  return typeof message === 'string' && message.trim() ? message : null;
}
