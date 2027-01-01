import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, DOCUMENT, OnInit, computed, inject, effect, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { Breadcrumb } from '@shared/components/breadcrumb/breadcrumb';
import { PageFailure, PageState } from '@shared/components/page-state/page-state';
import { PhoneField } from '@shared/components/phone-field/phone-field';
import { Skeleton } from '@shared/components/skeleton/skeleton';
import { StatusBadge } from '@shared/components/status-badge/status-badge';
import { TextField } from '@shared/components/text-field/text-field';
import { FeedbackService } from '@shared/core/feedback/feedback.service';
import { dateLabels } from '@shared/core/i18n/date-labels';
import { localizedName } from '@shared/core/i18n/localized-name';
import { translations } from '@shared/core/i18n/translations';
import { fieldError } from '@shared/core/interceptors/error-notifier';
import { asUtc } from '@shared/utils/date';
import { errorKey, notBlank } from '@shared/validators/form-error';
import { dayText } from '../../../../utils/day-text';
import { JoinRequest } from '../../../requests/model/request.model';
import { REQUEST_TONES } from '../../../requests/utils/request-status';
import { NAME_MAX_LENGTH, SLUG_MAX_LENGTH, SalonDetails } from '../../model/salon.model';
import { SALON_FIELDS } from '../../repository/salon.repository';
import { SalonsService } from '../../service/salons.service';
import { SALON_TONES, SETUP_STEPS, SLUG_PATTERN, slugFrom } from '../../utils/salon';

const CONTROLS = { NameAr: 'nameAr', NameEn: 'nameEn', Slug: 'slug', Phone: 'phone', OwnerName: 'ownerName', OwnerEmail: 'ownerEmail' } as const;
type ControlName = (typeof CONTROLS)[keyof typeof CONTROLS];

/** Adds a salon, by hand or from a join request, and edits one. */
@Component({
  selector: 'app-salon-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, TranslatePipe, ButtonModule, Breadcrumb, PageState, PhoneField, Skeleton, StatusBadge, TextField],
  templateUrl: './salon-form.html',
  styleUrl: './salon-form.scss',
})
export class SalonForm implements OnInit {
  private readonly salons = inject(SalonsService);
  private readonly feedback = inject(FeedbackService);
  private readonly router = inject(Router);
  private readonly history = inject(DOCUMENT).defaultView?.history;
  private readonly t = translations();
  private readonly when = dateLabels();

  /** Set on the edit route; a new salon has none. */
  readonly id = input<string>();

  protected readonly name = localizedName();
  protected readonly day = dayText();
  protected readonly added = (value: string) => this.when.date(asUtc(value));
  protected readonly salonTones = SALON_TONES;
  protected readonly requestTones = REQUEST_TONES;

  protected readonly form = inject(NonNullableFormBuilder).group({
    nameAr: ['', [Validators.required, notBlank, Validators.maxLength(NAME_MAX_LENGTH)]],
    nameEn: ['', [Validators.required, notBlank, Validators.maxLength(NAME_MAX_LENGTH)]],
    phone: ['', Validators.required],
    slug: ['', [Validators.required, Validators.maxLength(SLUG_MAX_LENGTH), Validators.pattern(SLUG_PATTERN)]],
    ownerName: ['', [Validators.required, notBlank, Validators.maxLength(NAME_MAX_LENGTH)]],
    ownerEmail: ['', [Validators.required, Validators.email]],
  });

  protected readonly request = signal<JoinRequest | null>(null);
  protected readonly salon = signal<SalonDetails | null>(null);
  protected readonly failed = signal<PageFailure | null>(null);
  protected readonly saving = signal(false);
  protected readonly submitted = signal(false);
  protected readonly failure = signal('');
  protected readonly editing = computed(() => this.id() !== undefined);
  protected readonly ready = computed(() => !this.editing() || this.salon() !== null);
  protected readonly done = computed(() => SETUP_STEPS.filter((key) => this.salon()?.setup[key]).length);
  protected readonly total = SETUP_STEPS.length;
  protected readonly crumbs = computed(() => [
    { label: this.t('SALONS.TITLE'), link: '/salons' },
    { label: this.t(this.editing() ? 'COMMON.EDIT' : 'SALONS.ADD') },
  ]);

  constructor() {
    const title = inject(Title);
    effect(() => title.setTitle(this.t(this.editing() ? 'SALONS.EDIT_TITLE' : 'SALONS.ADD')));
    const { nameEn, slug } = this.form.controls;
    // The link follows the English name until someone types their own.
    nameEn.valueChanges.pipe(takeUntilDestroyed()).subscribe((name) => {
      if (slug.pristine && !this.editing()) slug.setValue(slugFrom(name));
    });
  }

  ngOnInit(): void {
    if (this.editing()) this.load();
    else this.prefill();
  }

  protected load(): void {
    const id = Number(this.id());
    this.failed.set(null);
    if (!Number.isInteger(id) || id < 1) return this.failed.set('missing');
    this.salons.byId(id).subscribe({
      next: ({ data }) => (data ? this.fill(data) : this.failed.set('missing')),
      error: (error: HttpErrorResponse) => this.failed.set(error.status === 404 ? 'missing' : 'error'),
    });
  }

  protected error(name: ControlName): string {
    const control: AbstractControl = this.form.controls[name];
    const server = control.getError('server');
    if (server) return server;
    if (name === 'slug' && control.hasError('pattern') && (this.submitted() || control.touched)) return this.t('SALONS.SLUG_INVALID');
    const key = errorKey(control, this.submitted());
    return key ? this.t(key) : '';
  }

  protected submit(): void {
    this.submitted.set(true);
    this.failure.set('');
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    const { slug: link, ...details } = this.form.getRawValue();
    const refused = (error: HttpErrorResponse) => this.refused(error);
    const request = this.editing()
      ? this.salons.update(this.salon()!.id, details, refused)
      : this.salons.create({ ...details, slug: link, requestId: this.request()?.id ?? null }, refused);
    request.subscribe((saved) => {
      this.saving.set(false);
      if (!saved) return;
      this.form.markAsPristine();
      void this.leave(this.name(details), details.ownerName, details.ownerEmail);
    });
  }

  protected cancel(): void {
    void this.router.navigate(this.editing() ? ['/salons', this.id()] : [this.request() ? '/requests' : '/salons']);
  }

  canLeave(): boolean | Promise<boolean> {
    return this.feedback.confirmLeave(this.form.dirty);
  }

  /** A new salon has no password, so what its owner does next is said before moving on. */
  private async leave(salon: string, owner: string, email: string): Promise<void> {
    if (this.editing()) {
      await this.router.navigate(['/salons', this.id()]);
      return;
    }
    await this.router.navigateByUrl('/salons');
    await this.feedback.notice(
      this.t('SALONS.CREATED_TITLE', { name: salon }),
      this.t('SALONS.CREATED_BODY', { owner, email }),
      'COMMON.OK',
    );
  }

  private prefill(): void {
    const request = (this.history?.state as { request?: JoinRequest } | null)?.request;
    if (!request) return;
    this.request.set(request);
    const latin = /^[\x20-\x7e]+$/.test(request.salonName);
    this.form.patchValue({
      [latin ? 'nameEn' : 'nameAr']: request.salonName,
      phone: request.phone,
      ownerName: request.contactName,
    });
  }

  private fill(salon: SalonDetails): void {
    this.salon.set(salon);
    const { nameAr, nameEn, slug, phone, owner } = salon;
    this.form.reset({ nameAr, nameEn, slug, phone: phone ?? '', ownerName: owner.fullName, ownerEmail: owner.email });
    // The link is fixed once the salon exists.
    this.form.controls.slug.disable();
    if (owner.hasSignedIn) this.form.controls.ownerEmail.disable();
  }

  /** What the server said sits under its field until that field changes. */
  private refused(error: HttpErrorResponse): void {
    for (const field of SALON_FIELDS) {
      const message = fieldError(error, field);
      if (!message) continue;
      if (field === 'RequestId') this.failure.set(message);
      else this.form.controls[CONTROLS[field]].setErrors({ server: message });
    }
  }
}
