import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { SalonRequest, SalonRequestField } from '../model/salon-request.model';
import { SALON_REQUEST_REPOSITORY } from '../repository/salon-request.repository';
import { failureMessage, fieldFailures } from '../utils/signup-rules';

/** Provided by the register page: leaving it starts a fresh form. */
@Injectable()
export class SignupService {
  private readonly repository = inject(SALON_REQUEST_REPOSITORY);
  private readonly _sending = signal(false);
  private readonly _sent = signal<SalonRequest | null>(null);
  private readonly _error = signal('');

  private readonly _fields = signal<Partial<Record<SalonRequestField, string>>>({});

  readonly sending = this._sending.asReadonly();
  readonly sent = this._sent.asReadonly();
  readonly error = this._error.asReadonly();

  readonly fields = this._fields.asReadonly();

  send(request: SalonRequest): void {
    if (this._sending()) return;
    this._sending.set(true);
    this._error.set('');
    this._fields.set({});
    this.repository.send(request).subscribe({
      next: () => {
        this._sent.set(request);
        this._sending.set(false);
      },
      error: (error: HttpErrorResponse) => {
        const fields = fieldFailures(error);
        this._fields.set(fields);
        // Said under its field; no second message above the form.
        if (!Object.keys(fields).length) this._error.set(failureMessage(error));
        this._sending.set(false);
      },
    });
  }
}
