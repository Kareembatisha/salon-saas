import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { SalonRequest } from '../model/salon-request.model';
import { SALON_REQUEST_REPOSITORY } from '../repository/salon-request.repository';
import { failureMessage } from '../utils/signup-rules';

/** Provided by the register page: leaving it starts a fresh form. */
@Injectable()
export class SignupService {
  private readonly repository = inject(SALON_REQUEST_REPOSITORY);
  private readonly _sending = signal(false);
  private readonly _sent = signal<SalonRequest | null>(null);
  private readonly _error = signal('');

  readonly sending = this._sending.asReadonly();
  readonly sent = this._sent.asReadonly();
  readonly error = this._error.asReadonly();

  send(request: SalonRequest): void {
    if (this._sending()) return;
    this._sending.set(true);
    this._error.set('');
    this.repository.send(request).subscribe({
      next: () => {
        this._sent.set(request);
        this._sending.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this._error.set(failureMessage(error.status));
        this._sending.set(false);
      },
    });
  }
}
