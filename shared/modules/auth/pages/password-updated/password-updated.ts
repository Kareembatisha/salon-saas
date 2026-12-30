import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { dateLabels } from '@shared/core/i18n/date-labels';
import { AuthShell } from '../../components/auth-shell/auth-shell';
import { PasswordRecovery } from '../../service/password-recovery';

@Component({
  selector: 'app-password-updated',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AuthShell, TranslatePipe, ButtonModule],
  template: `
    <app-auth-shell heading="AUTH.UPDATED_TITLE">
      <div class="head">
        <span class="icon icon--success" aria-hidden="true"><i class="pi pi-check"></i></span>
        <h1>{{ 'AUTH.UPDATED_TITLE' | translate }}</h1>
        <p>{{ 'AUTH.UPDATED_TEXT' | translate }}</p>
      </div>
      <div class="stack">
        <p class="badge"><i class="pi pi-shield" aria-hidden="true"></i>{{ 'AUTH.ACCOUNT_SECURED' | translate }}</p>
        <p-button [label]="'AUTH.GO_TO_LOGIN' | translate" (onClick)="leave()" />
        @if (changedAt(); as at) {
          <p class="muted stamp">
            {{ 'AUTH.CHANGED_AT' | translate }} <bdi>{{ dates.full(at.toISOString()) }}</bdi>
            {{ 'AUTH.AT' | translate }} <bdi>{{ dates.time(at.toISOString()) }}</bdi>
          </p>
        }
      </div>
    </app-auth-shell>
  `,
  styleUrl: '../_auth-form.scss',
})
export class PasswordUpdated {
  private readonly router = inject(Router);
  protected readonly dates = dateLabels();
  protected readonly changedAt = inject(PasswordRecovery).changedAt;

  constructor() {
    // Only a password that was really changed gets this page.
    if (!this.changedAt()) void this.router.navigateByUrl('/login');
  }

  protected leave(): void {
    void this.router.navigateByUrl('/login');
  }
}
