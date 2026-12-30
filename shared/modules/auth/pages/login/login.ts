import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { TextField } from '@shared/components/text-field/text-field';
import { errorKey } from '@shared/validators/form-error';
import { safeReturnUrl } from '@shared/utils/return-url';
import { AuthShell } from '../../components/auth-shell/auth-shell';
import { AuthService, connectionError } from '../../service/auth.service';
import { PasswordRecovery } from '../../service/password-recovery';

@Component({
  selector: 'app-login',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AuthShell, ReactiveFormsModule, RouterLink, TranslatePipe, ButtonModule, TextField],
  templateUrl: './login.html',
  styleUrl: '../_auth-form.scss',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly recovery = inject(PasswordRecovery);

  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });
  protected readonly busy = signal(false);
  protected readonly submitted = signal(false);
  protected readonly failure = signal('');
  protected readonly notice = computed(() => connectionError(this.failure()));

  protected error(name: 'email' | 'password'): string {
    return errorKey(this.form.controls[name], this.submitted());
  }

  protected submit(): void {
    this.submitted.set(true);
    if (this.form.invalid || this.busy()) return;
    this.busy.set(true);
    this.failure.set('');
    this.auth.login(this.form.getRawValue()).subscribe((failure) => {
      this.busy.set(false);
      this.failure.set(failure ?? '');
      if (!failure) {
        this.recovery.clear();
        void this.router.navigateByUrl(safeReturnUrl(this.route.snapshot.queryParamMap.get('returnUrl')));
      }
    });
  }
}
