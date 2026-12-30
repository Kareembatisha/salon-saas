import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, ElementRef, computed, effect, inject, input, output, signal, untracked } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { FormActions } from '@shared/components/form-actions/form-actions';
import { LoadError } from '@shared/components/load-error/load-error';
import { SelectField } from '@shared/components/select-field/select-field';
import { Skeleton } from '@shared/components/skeleton/skeleton';
import { TextField } from '@shared/components/text-field/text-field';
import { fieldError } from '@shared/core/interceptors/error-notifier';
import { errorKey, notBlank } from '@shared/validators/form-error';
import { branchOptions } from '../../../../shared/branch/branch-options';
import { translations } from '@shared/core/i18n/translations';
import { AuthService } from '@shared/modules/auth/service/auth.service';
import { RolesService } from '../../../roles/service/roles.service';
import { COUNTRY_CODES, PASSWORD_PATTERN, UserDetails } from '../../model/user.model';
import { UsersService } from '../../service/users.service';

const passwordRule: ValidatorFn = ({ value }) => (!value || PASSWORD_PATTERN.test(value) ? null : { password: true });
const sameAsPassword: ValidatorFn = (group: AbstractControl) =>
  group.value.password === group.value.passwordConfirmation ? null : { mismatch: true };

@Component({
  selector: 'app-user-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, TranslatePipe, ToggleSwitchModule, FormActions, LoadError, SelectField, Skeleton, TextField],
  templateUrl: './user-form.html',
})
export class UserForm {
  private readonly service = inject(UsersService);
  private readonly auth = inject(AuthService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly t = translations();

  /** `null` for a new user. */
  readonly userId = input<number | null>(null);
  readonly done = output<void>();
  readonly cancelled = output<void>();

  protected readonly busy = this.service.busy;
  protected readonly submitted = signal(false);
  /** Editing keeps the password unless this is ticked. */
  protected readonly changingPassword = signal(false);
  protected readonly details = signal<UserDetails | null>(null);
  protected readonly failed = signal(false);
  /** The address the server refused and why; the note goes once it is edited. */
  private readonly refused = signal<{ email: string; message: string } | null>(null);
  protected readonly branches = branchOptions();
  protected readonly roles = toSignal(inject(RolesService).options(), { initialValue: [] });
  /** Only someone who works everywhere can give that to another. */
  protected readonly canUseAll = this.auth.allBranches;
  protected readonly isSelf = computed(() => this.userId() === this.auth.user()?.id);
  protected readonly countryCodes = computed(() => {
    const saved = this.details()?.countryCode;
    const codes = saved && !COUNTRY_CODES.includes(saved) ? [saved, ...COUNTRY_CODES] : COUNTRY_CODES;
    return codes.map((value) => ({ value, label: value }));
  });

  protected readonly form = new FormGroup(
    {
      fullName: new FormControl('', { nonNullable: true, validators: [Validators.required, notBlank, Validators.maxLength(100)] }),
      email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
      countryCode: new FormControl('+20', { nonNullable: true }),
      phoneNumber: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/^\d{6,15}$/)] }),
      roleId: new FormControl<number | null>(null, Validators.required),
      allBranches: new FormControl(false, { nonNullable: true }),
      branchIds: new FormControl<number[]>([], { nonNullable: true }),
      password: new FormControl('', { nonNullable: true, validators: passwordRule }),
      passwordConfirmation: new FormControl('', { nonNullable: true }),
    },
    { validators: sameAsPassword },
  );

  constructor() {
    effect(() => {
      const id = this.userId();
      untracked(() => {
        if (id === null) this.form.controls.password.addValidators(Validators.required);
        else this.load();
      });
    });
  }

  protected load(): void {
    this.failed.set(false);
    this.service.byId(this.userId()!).subscribe({
      next: ({ data }) => (data ? this.fill(data) : this.failed.set(true)),
      error: () => this.failed.set(true),
    });
  }

  unsaved(): boolean {
    return this.form.dirty;
  }

  protected error(name: 'fullName' | 'email' | 'phoneNumber' | 'roleId' | 'password'): string {
    const key = errorKey(this.form.controls[name], this.submitted());
    return key ? this.t(key === 'VALIDATION.pattern' ? 'VALIDATION.phone' : key) : '';
  }

  protected emailError(): string {
    const refused = this.refused();
    return refused && refused.email === this.form.controls.email.value ? refused.message : this.error('email');
  }

  protected mismatch(): string {
    return this.submitted() && this.form.hasError('mismatch') ? this.t('VALIDATION.mismatch') : '';
  }

  protected branchesMissing(): boolean {
    const { allBranches, branchIds } = this.form.getRawValue();
    return !allBranches && !branchIds.length;
  }

  protected changePassword(on: boolean): void {
    const { password, passwordConfirmation } = this.form.controls;
    this.changingPassword.set(on);
    // Hidden fields must not be sent or block saving.
    password.reset();
    passwordConfirmation.reset();
    if (on) password.addValidators(Validators.required);
    else password.removeValidators(Validators.required);
    password.updateValueAndValidity();
  }

  protected pickBranch(id: number, checked: boolean): void {
    const ids = this.form.controls.branchIds.value;
    this.form.controls.branchIds.markAsDirty();
    this.form.controls.branchIds.setValue(checked ? [...ids, id] : ids.filter((item) => item !== id));
  }

  protected submit(): void {
    this.submitted.set(true);
    if (this.form.invalid || this.branchesMissing() || this.busy()) return;
    const { password, passwordConfirmation, roleId, branchIds, ...rest } = this.form.getRawValue();
    const base = { ...rest, fullName: rest.fullName.trim(), roleId: roleId!, branchIds: rest.allBranches ? [] : branchIds };
    const id = this.userId();
    const refuse = (error: HttpErrorResponse) => {
      const message = fieldError(error, 'email');
      if (!message) return;
      this.refused.set({ email: rest.email, message });
      // It may be scrolled out of view, with no toast to say anything happened.
      this.host.nativeElement.querySelector<HTMLInputElement>('input[type="email"]')?.focus();
    };
    const request =
      id === null
        ? this.service.create({ ...base, password, passwordConfirmation }, refuse)
        : this.service.update(id, { ...base, newPassword: password || null, newPasswordConfirmation: passwordConfirmation || null }, refuse);
    request.subscribe((result) => result && this.done.emit());
  }

  private fill(details: UserDetails): void {
    this.details.set(details);
    this.form.patchValue({ ...details, branchIds: details.branches.map((branch) => branch.id) });
    if (this.isSelf()) {
      this.form.controls.roleId.disable();
      this.form.controls.allBranches.disable();
    }
  }
}
