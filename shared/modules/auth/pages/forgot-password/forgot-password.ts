import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { FeedbackService } from '@shared/core/feedback/feedback.service';
import { TextField } from '@shared/components/text-field/text-field';
import { errorKey } from '@shared/validators/form-error';
import { AuthShell } from '../../components/auth-shell/auth-shell';
import { AuthService, connectionError } from '../../service/auth.service';
import { PasswordRecovery } from '../../service/password-recovery';

@Component({
  selector: 'app-forgot-password',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AuthShell, ReactiveFormsModule, RouterLink, TranslatePipe, ButtonModule, TextField],
  templateUrl: './forgot-password.html',
  styleUrl: '../_auth-form.scss',
})
export class ForgotPassword {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly recovery = inject(PasswordRecovery);
  private readonly feedback = inject(FeedbackService);
  private readonly translate = inject(TranslateService);

  protected readonly form = inject(NonNullableFormBuilder).group({
    email: [this.recovery.email(), [Validators.required, Validators.email]],
  });
  protected readonly busy = signal(false);
  protected readonly submitted = signal(false);
  protected readonly failure = signal('');
  protected readonly notice = computed(() => connectionError(this.failure()));

  protected error(): string {
    return errorKey(this.form.controls.email, this.submitted());
  }

  protected submit(): void {
    this.submitted.set(true);
    const { email } = this.form.getRawValue();
    if (this.form.invalid || this.busy()) return;
    this.busy.set(true);
    this.auth.forgotPassword(email).subscribe((failure) => {
      this.busy.set(false);
      this.failure.set(failure ?? '');
      if (failure) return;
      this.recovery.email.set(email);
      this.feedback.success(this.translate.instant('AUTH.CODE_RESENT'));
      void this.router.navigateByUrl('/verify-code');
    });
  }
}
