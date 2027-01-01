import { Injectable, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Observable, catchError, finalize, map, of, tap } from 'rxjs';
import { FeedbackService } from '@shared/core/feedback/feedback.service';
import { ApiResponse } from '@shared/model/api-response.model';
import { Policies, SettingsData, SettingsPayload } from '../model/settings.model';
import { SETTINGS_REPOSITORY } from '../repository/settings.repository';

@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly repository = inject(SETTINGS_REPOSITORY);
  private readonly feedback = inject(FeedbackService);
  private readonly translate = inject(TranslateService);

  private readonly _busy = signal(false);
  readonly busy = this._busy.asReadonly();

  get() {
    return this.repository.get();
  }

  policies() {
    return this.repository.policies();
  }

  save({ cancellationCutoffMinutes, updatedAt, ...payload }: SettingsData): Observable<boolean> {
    return this.write(this.repository.update(payload as SettingsPayload));
  }

  savePolicies(payload: Policies): Observable<boolean> {
    return this.write(this.repository.updatePolicies(payload));
  }

  private write(request: Observable<ApiResponse<null>>): Observable<boolean> {
    this._busy.set(true);
    return request.pipe(
      tap(() => this.feedback.success(this.translate.instant('SETTINGS.SAVED'))),
      map(() => true),
      // The error interceptor already told the user why.
      catchError(() => of(false)),
      finalize(() => this._busy.set(false)),
    );
  }
}
