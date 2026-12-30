import { Injectable, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { catchError, finalize, map, of, tap } from 'rxjs';
import { FeedbackService } from '@shared/core/feedback/feedback.service';
import { SupportInfo } from '../model/support.model';
import { SUPPORT_CONTACT_REPOSITORY } from '../repository/support-contact.repository';

/** The contact details customers see in the app. */
@Injectable({ providedIn: 'root' })
export class SupportContactService {
  private readonly repository = inject(SUPPORT_CONTACT_REPOSITORY);
  private readonly feedback = inject(FeedbackService);
  private readonly translate = inject(TranslateService);

  private readonly _busy = signal(false);
  readonly busy = this._busy.asReadonly();

  info() {
    return this.repository.info();
  }

  /** False when it failed: the interceptor has already said why. */
  updateInfo(payload: SupportInfo) {
    this._busy.set(true);
    return this.repository.updateInfo(payload).pipe(
      tap(() => this.feedback.success(this.translate.instant('SUPPORT.SAVED'))),
      map(() => true),
      catchError(() => of(false)),
      finalize(() => this._busy.set(false)),
    );
  }
}
