import { HttpErrorResponse } from '@angular/common/http';
import { FeedbackService } from '@shared/core/feedback/feedback.service';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { FormActions } from '@shared/components/form-actions/form-actions';
import { PageHeader } from '@shared/components/page-header/page-header';
import { PageFailure, PageState } from '@shared/components/page-state/page-state';
import { Skeleton } from '@shared/components/skeleton/skeleton';
import { PhoneField } from '@shared/components/phone-field/phone-field';
import { TextField } from '@shared/components/text-field/text-field';
import { errorKey } from '@shared/validators/form-error';
import { localizedName } from '@shared/core/i18n/localized-name';
import { translations } from '@shared/core/i18n/translations';
import { BranchesService } from '../../service/branches.service';
import { BranchForm, createBranchForm, toBranchPayload } from '../../utils/branch-form';

@Component({
  selector: 'app-branches-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, TranslatePipe, ToggleSwitchModule, FormActions, PageHeader, PhoneField, TextField, PageState, Skeleton],
  templateUrl: './branches-form.html',
  styleUrl: './branches-form.scss',
})
export class BranchesForm {
  private readonly feedback = inject(FeedbackService);
  private readonly service = inject(BranchesService);
  private readonly router = inject(Router);
  private readonly name = localizedName();
  private readonly t = translations();

  /** Absent on /branches/new. */
  readonly id = input<string>();

  protected readonly busy = this.service.busy;
  protected readonly submitted = signal(false);
  /** Null while an existing branch loads. */
  protected readonly form = signal<BranchForm | null>(null);
  private readonly title = signal('');
  protected readonly failed = signal<PageFailure | null>(null);

  protected readonly heading = computed(() => this.t(this.id() ? 'BRANCHES.EDIT_TITLE' : 'BRANCHES.NEW_TITLE'));
  protected readonly crumbs = computed(() => [
    { label: this.t('BRANCHES.TITLE'), link: '/branches' },
    { label: this.id() ? this.title() : this.heading() },
  ]);

  constructor() {
    effect(() => {
      const id = this.id();
      untracked(() => {
        if (!id) return this.form.set(createBranchForm());
        this.load(Number(id));
      });
    });
  }

  protected load(id = Number(this.id())): void {
    this.failed.set(null);
    this.form.set(null);
    this.service.byId(id).subscribe({
      next: ({ data }) => {
        if (!data) return;
        this.title.set(this.name(data));
        this.form.set(createBranchForm(data));
      },
      error: (error: HttpErrorResponse) => this.failed.set(error.status === 404 ? 'missing' : 'error'),
    });
  }

  /** The row that offers its times to the others: the first open day, if there is another. */
  protected copyFrom(form: BranchForm): number {
    const open = form.controls.workingHours.controls.flatMap((day, index) => (day.controls.isOpen.value ? [index] : []));
    return open.length > 1 ? open[0] : -1;
  }

  protected copyHours(form: BranchForm, from: number): void {
    const { openTime, closeTime } = form.controls.workingHours.at(from).getRawValue();
    for (const day of form.controls.workingHours.controls) {
      if (day.controls.isOpen.value) day.patchValue({ openTime, closeTime });
    }
    form.markAsDirty();
  }

  protected error(form: BranchForm, name: 'nameAr' | 'nameEn' | 'address' | 'phone' | 'mapUrl'): string {
    const key = errorKey(form.controls[name], this.submitted());
    return key ? this.t(key, form.controls[name].errors?.['maxlength']) : '';
  }

  protected objectKey(errors: object): string {
    return Object.keys(errors)[0];
  }

  protected back(): void {
    void this.router.navigate(this.id() ? ['/branches', this.id()] : ['/branches']);
  }

  protected submit(form: BranchForm): void {
    this.submitted.set(true);
    if (form.invalid || this.busy()) return;
    const payload = toBranchPayload(form);
    const id = this.id();
    const request = id ? this.service.update(Number(id), payload) : this.service.create(payload);
    request.subscribe((result) => {
      if (!result) return;
      form.markAsPristine();
      this.back();
    });
  }

  canLeave(): boolean | Promise<boolean> {
    return this.feedback.confirmLeave(!!this.form()?.dirty);
  }
}
