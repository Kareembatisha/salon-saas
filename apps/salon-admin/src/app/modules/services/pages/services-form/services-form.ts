import { FeedbackService } from '@shared/core/feedback/feedback.service';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { FormActions } from '@shared/components/form-actions/form-actions';
import { PageHeader } from '@shared/components/page-header/page-header';
import { TextField } from '@shared/components/text-field/text-field';
import { errorKey } from '@shared/validators/form-error';
import { BranchStore } from '../../../../shared/branch/branch.store';
import { localizedName } from '@shared/core/i18n/localized-name';
import { translations } from '@shared/core/i18n/translations';
import { ServicesService } from '../../service/services.service';
import { ServiceForm, createServiceForm, toServicePayload } from '../../utils/service-form';

@Component({
  selector: 'app-services-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, TranslatePipe, ButtonModule, ToggleSwitchModule, FormActions, PageHeader, TextField],
  templateUrl: './services-form.html',
  styleUrl: './services-form.scss',
})
export class ServicesForm {
  private readonly feedback = inject(FeedbackService);
  private readonly service = inject(ServicesService);
  private readonly router = inject(Router);
  private readonly branchStore = inject(BranchStore);
  private readonly name = localizedName();
  private readonly t = translations();

  /** Absent on /services/new. */
  readonly id = input<string>();

  protected readonly busy = this.service.busy;
  protected readonly submitted = signal(false);
  protected readonly form = signal<ServiceForm | null>(null);
  private readonly title = signal('');
  protected readonly heading = computed(() => this.t(this.id() ? 'SERVICES.EDIT_TITLE' : 'SERVICES.NEW_TITLE'));
  protected readonly crumbs = computed(() => [
    { label: this.t('SERVICES.TITLE'), link: '/services' },
    { label: this.id() ? this.title() : this.heading() },
  ]);

  constructor() {
    effect(() => {
      const id = this.id();
      untracked(() => {
        const branchIds = this.branchStore.branches().map((branch) => branch.id);
        if (!id) return this.form.set(createServiceForm(branchIds));
        this.service.byId(Number(id)).subscribe(({ data }) => {
          if (!data) return;
          this.title.set(this.name(data));
          this.form.set(createServiceForm(branchIds, data));
        });
      });
    });
  }

  protected branchName(id: number): string {
    const branch = this.branchStore.branches().find((item) => item.id === id);
    return branch ? this.name({ nameAr: branch.name.ar, nameEn: branch.name.en }) : '';
  }

  protected nameError(form: ServiceForm, field: 'nameAr' | 'nameEn'): string {
    const key = errorKey(form.controls[field], this.submitted());
    return key ? this.t(key, form.controls[field].errors?.['maxlength']) : '';
  }

  protected rowError(row: ServiceForm['controls']['branches']['controls'][number]): string {
    const { durationMinutes, price } = row.controls;
    return errorKey(durationMinutes, this.submitted()) || errorKey(price, this.submitted());
  }

  /** Copies one set of values into every branch row. */
  protected applyToAll(form: ServiceForm, durationMinutes: string, price: string): void {
    for (const row of form.controls.branches.controls) {
      if (durationMinutes) row.controls.durationMinutes.setValue(Number(durationMinutes));
      if (price) row.controls.price.setValue(Number(price));
    }
    form.markAsDirty();
  }

  /** One branch's row, written over all the others. */
  protected copyToAll(form: ServiceForm, index: number): void {
    const source = form.controls.branches.at(index).getRawValue();
    for (const row of form.controls.branches.controls) {
      row.patchValue({ isActive: source.isActive, durationMinutes: source.durationMinutes, price: source.price });
    }
    form.markAsDirty();
  }

  protected back(): void {
    void this.router.navigateByUrl('/services');
  }

  protected submit(form: ServiceForm): void {
    this.submitted.set(true);
    if (form.invalid || this.busy()) return;
    const payload = toServicePayload(form);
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
