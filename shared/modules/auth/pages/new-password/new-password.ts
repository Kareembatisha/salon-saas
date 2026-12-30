import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { TextField } from '@shared/components/text-field/text-field';
import { errorKey } from '@shared/validators/form-error';
import { AuthShell } from '../../components/auth-shell/auth-shell';
import { AuthService, connectionError } from '../../service/auth.service';
import { PasswordRecovery } from '../../service/password-recovery';
import { PASSWORD_RULES, strength, strengthLevel, strongPassword } from '../../utils/password-rules';

@Component({
  selector: 'app-new-password',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AuthShell, ReactiveFormsModule, RouterLink, TranslatePipe, ButtonModule, TextField],
  templateUrl: './new-password.html',
  styleUrls: ['../_auth-form.scss', './new-password.scss'],
})
export class NewPassword {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly recovery = inject(PasswordRecovery);

  protected readonly form = inject(NonNullableFormBuilder).group({
    newPassword: ['', [Validators.required, strongPassword]],
    newPasswordConfirmation: ['', Validators.required],
  });
  private readonly password = toSignal(this.form.controls.newPassword.valueChanges, { initialValue: '' });
  protected readonly rules = computed(() => PASSWORD_RULES.map((rule) => ({ key: rule.key, met: rule.test(this.password()) })));
  protected readonly strength = computed(() => strength(this.password()));
  protected readonly level = computed(() => strengthLevel(this.password()));
  protected readonly busy = signal(false);
  protected readonly submitted = signal(false);
  protected readonly failure = signal('');
  protected readonly notice = computed(() => connectionError(this.failure()));

  constructor() {
    if (!this.recovery.token()) void this.router.navigateByUrl('/forgot-password');
  }

  protected error(name: 'newPassword' | 'newPasswordConfirmation'): string {
    const key = errorKey(this.form.controls[name], this.submitted());
    if (key || name === 'newPassword' || !this.submitted()) return key;
    const { newPassword, newPasswordConfirmation } = this.form.getRawValue();
    return newPassword === newPasswordConfirmation ? '' : 'VALIDATION.mismatch';
  }

  protected submit(): void {
    this.submitted.set(true);
    if (this.form.invalid || this.error('newPasswordConfirmation') || this.busy()) return;
    this.busy.set(true);
    this.auth
      .resetPassword({ ...this.form.getRawValue(), email: this.recovery.email(), token: this.recovery.token() })
      .subscribe((failure) => {
        this.busy.set(false);
        this.failure.set(failure ?? '');
        if (failure) return;
        this.recovery.changedAt.set(new Date());
        this.recovery.clear();
        void this.router.navigateByUrl('/password-updated');
      });
  }
}
