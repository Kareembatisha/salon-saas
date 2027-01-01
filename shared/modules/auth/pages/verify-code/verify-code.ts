import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { FeedbackService } from '@shared/core/feedback/feedback.service';
import { AuthShell } from '../../components/auth-shell/auth-shell';
import { CODE_LENGTH, CodeInput } from '../../components/code-input/code-input';
import { AuthService } from '../../service/auth.service';
import { PasswordRecovery } from '../../service/password-recovery';

const RESEND_SECONDS = 60;

@Component({
  selector: 'app-verify-code',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AuthShell, CodeInput, RouterLink, TranslatePipe, ButtonModule],
  templateUrl: './verify-code.html',
  styleUrl: '../_auth-form.scss',
})
export class VerifyCode {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly recovery = inject(PasswordRecovery);
  private readonly feedback = inject(FeedbackService);
  private readonly translate = inject(TranslateService);

  protected readonly email = this.recovery.email;
  protected readonly code = signal('');
  protected readonly busy = signal(false);
  protected readonly resending = signal(false);
  protected readonly failure = signal('');
  protected readonly waiting = signal(RESEND_SECONDS);
  protected readonly clock = computed(() => `${Math.floor(this.waiting() / 60)}:${String(this.waiting() % 60).padStart(2, '0')}`);
  /** The code was never judged (no connection, server down): offer to send it again. */
  protected readonly retryable = computed(() => this.failure().startsWith('ERRORS.') && this.code().length === CODE_LENGTH);

  constructor() {
    if (!this.email()) void this.router.navigateByUrl('/forgot-password');
    const timer = setInterval(() => this.waiting.update((left) => Math.max(0, left - 1)), 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  /** The sixth digit verifies by itself. */
  protected enter(code: string): void {
    this.code.set(code);
    this.failure.set('');
    if (code.length === CODE_LENGTH) this.submit();
  }

  protected submit(): void {
    if (this.busy()) return;
    if (this.code().length < CODE_LENGTH) {
      this.failure.set('AUTH.CODE_INCOMPLETE');
      return;
    }
    this.busy.set(true);
    this.failure.set('');
    this.auth.verifyPasswordCode(this.email(), this.code()).subscribe((result) => {
      this.busy.set(false);
      if ('error' in result) {
        this.failure.set(result.error);
        return;
      }
      this.recovery.token.set(result.token);
      void this.router.navigateByUrl('/new-password');
    });
  }

  /** The countdown restarts only when a code was really sent. */
  protected resend(): void {
    if (this.waiting() || this.resending()) return;
    this.resending.set(true);
    this.auth.forgotPassword(this.email()).subscribe((failure) => {
      this.resending.set(false);
      this.failure.set(failure ?? '');
      if (failure) return;
      this.waiting.set(RESEND_SECONDS);
      this.feedback.success(this.translate.instant('AUTH.CODE_RESENT'));
    });
  }
}
