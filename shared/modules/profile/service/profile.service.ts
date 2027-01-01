import { Injectable, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { catchError, finalize, map, of, tap } from 'rxjs';
import { FeedbackService } from '@shared/core/feedback/feedback.service';
import { AuthService } from '../../auth/service/auth.service';
import { ProfilePayload } from '../model/profile.model';
import { PROFILE_REPOSITORY } from '../repository/profile.repository';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly repository = inject(PROFILE_REPOSITORY);
  private readonly auth = inject(AuthService);
  private readonly feedback = inject(FeedbackService);
  private readonly translate = inject(TranslateService);

  private readonly _busy = signal(false);
  readonly busy = this._busy.asReadonly();

  get() {
    return this.repository.get();
  }

  update(payload: ProfilePayload) {
    this._busy.set(true);
    return this.repository.update(payload).pipe(
      tap(() => {
        this.auth.updateUser({ fullName: payload.fullName, email: payload.email });
        this.feedback.success(this.translate.instant('PROFILE.SAVED'));
      }),
      map(() => true),
      catchError(() => of(false)),
      finalize(() => this._busy.set(false)),
    );
  }
}
