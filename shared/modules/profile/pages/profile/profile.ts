import { ChangeDetectionStrategy, Component, booleanAttribute, computed, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { ImageUpload } from '@shared/components/image-upload/image-upload';
import { PageHeader } from '@shared/components/page-header/page-header';
import { TextField } from '@shared/components/text-field/text-field';
import { FeedbackService } from '@shared/core/feedback/feedback.service';
import { LanguageService } from '@shared/core/i18n/language.service';
import { ACCENT_CHOICE } from '@shared/core/theme/accent.service';
import { ThemeService } from '@shared/core/theme/theme.service';
import { translations } from '@shared/core/i18n/translations';
import { SessionStore } from '@shared/core/session/session.store';
import { AuthService } from '../../../auth/service/auth.service';
import { strongPassword } from '../../../auth/utils/password-rules';
import { AccentPicker } from '@shared/components/accent-picker/accent-picker';
import { ProfileService } from '../../service/profile.service';

@Component({
  selector: 'app-profile',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, TranslatePipe, ButtonModule, ImageUpload, PageHeader, TextField, AccentPicker],
  templateUrl: './profile.html',
})
export class Profile {
  /** Set by a route whose app lists what the user may do. */
  readonly showPermissions = input(false, { transform: booleanAttribute });

  protected readonly service = inject(ProfileService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly session = inject(SessionStore);
  private readonly feedback = inject(FeedbackService);
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly t = translations();
  private readonly languages = inject(LanguageService);

  private countryCode = '+20';
  protected readonly themes = inject(ThemeService);
  protected readonly accentChoice = inject(ACCENT_CHOICE);
  protected readonly initials = computed(() =>
    (this.session.session()?.user.name[this.languages.language()] ?? '')
      .split(' ')
      .slice(0, 2)
      .map((word) => word.charAt(0))
      .join(''),
  );
  protected readonly imageUrl = signal('');
  private removeImage = false;
  protected readonly details = this.fb.group({
    image: [null as File | null],
    fullName: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email]],
    phoneNumber: ['', Validators.pattern(/^\d{6,15}$/)],
  });
  protected readonly password = this.fb.group({
    currentPassword: ['', Validators.required],
    newPassword: ['', [Validators.required, strongPassword]],
    newPasswordConfirmation: ['', Validators.required],
  });
  protected readonly changing = signal(false);
  protected readonly passwordError = signal('');
  private readonly tried = signal({ details: false, password: false });

  private readonly permissions = computed(() => this.session.session()?.permissions ?? []);
  protected readonly permissionCount = computed(() => this.permissions().length);
  /** The sections the user can reach, not every single permission. */
  protected readonly areas = computed(() => [...new Set(this.permissions().map((permission) => permission.split('.')[0]))]);

  constructor() {
    this.load();
  }

  private load(): void {
    this.service.get().subscribe(({ data }) => {
      if (!data) return;
      this.countryCode = data.countryCode ?? '+20';
      this.imageUrl.set(data.imageUrl ?? '');
      this.details.reset({ fullName: data.fullName, email: data.email, phoneNumber: data.phoneNumber ?? '' });
    });
  }

  protected clearImage(): void {
    this.removeImage = true;
    this.details.markAsDirty();
    this.imageUrl.set('');
  }

  protected detailError(name: 'fullName' | 'email' | 'phoneNumber'): string {
    const control = this.details.controls[name];
    if (!this.tried().details || control.valid) return '';
    return this.t(control.hasError('required') ? 'PROFILE.REQUIRED' : `PROFILE.INVALID_${name}`);
  }

  protected fieldError(name: 'currentPassword' | 'newPassword' | 'newPasswordConfirmation'): string {
    if (!this.tried().password) return '';
    const { currentPassword, newPassword, newPasswordConfirmation } = this.password.getRawValue();
    const control = this.password.controls[name];
    if (control.hasError('required')) return this.t('PROFILE.REQUIRED');
    if (control.hasError('password')) return this.t('PROFILE.WEAK');
    if (name === 'newPassword' && newPassword === currentPassword) return this.t('PROFILE.SAME');
    return name === 'newPasswordConfirmation' && newPassword !== newPasswordConfirmation ? this.t('PROFILE.MISMATCH') : '';
  }

  protected saveDetails(): void {
    this.tried.update((tried) => ({ ...tried, details: true }));
    if (this.details.invalid) return;
    const details = this.details.getRawValue();
    // A newly picked picture replaces the old one, so there is nothing left to remove.
    const removeImage = this.removeImage && !details.image;
    this.service.update({ ...details, countryCode: this.countryCode, removeImage }).subscribe((saved) => {
      if (!saved) return;
      this.removeImage = false;
      this.load();
    });
  }

  protected changePassword(): void {
    this.tried.update((tried) => ({ ...tried, password: true }));
    this.passwordError.set('');
    const value = this.password.getRawValue();
    if (this.password.invalid || value.newPassword === value.currentPassword || value.newPassword !== value.newPasswordConfirmation) return;
    this.changing.set(true);
    this.auth.changePassword(value).subscribe((problem) => {
      this.changing.set(false);
      if (problem) return this.passwordError.set(problem);
      // The server cancels every session, this one included: sign in again with the new password.
      this.password.reset();
      this.details.markAsPristine();
      this.feedback.success(this.t('PROFILE.PASSWORD_SAVED'));
      this.auth.clearSession();
      void this.router.navigateByUrl('/login');
    });
  }

  canLeave(): boolean | Promise<boolean> {
    return this.feedback.confirmLeave(this.details.dirty || this.password.dirty);
  }
}
