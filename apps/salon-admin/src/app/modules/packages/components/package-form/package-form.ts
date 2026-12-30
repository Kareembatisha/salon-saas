import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal, output, signal, viewChild } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { FormActions } from '@shared/components/form-actions/form-actions';
import { TextField } from '@shared/components/text-field/text-field';
import { errorKey, notBlank } from '@shared/validators/form-error';
import { translations } from '@shared/core/i18n/translations';
import { ServicePicker } from '../../../services/components/service-picker/service-picker';
import { MIN_SERVICES, NAME_MAX_LENGTH, PRICE_MAX, PackageListItem } from '../../model/package.model';
import { PackagesService } from '../../service/packages.service';

@Component({
  selector: 'app-package-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, TranslatePipe, FormActions, TextField, ServicePicker],
  templateUrl: './package-form.html',
})
export class PackageForm {
  private readonly service = inject(PackagesService);
  private readonly t = translations();

  readonly item = input<PackageListItem | null>(null);
  readonly branchId = input.required<number>();
  readonly branchName = input('');
  readonly done = output<void>();

  private readonly picker = viewChild.required(ServicePicker);
  protected readonly busy = this.service.busy;
  protected readonly submitted = signal(false);
  protected readonly serviceIds = linkedSignal(() => this.item()?.services.map((s) => s.serviceId) ?? []);
  protected readonly form = linkedSignal(() => {
    const item = this.item();
    const name = (value = '') =>
      new FormControl(value, { nonNullable: true, validators: [Validators.required, notBlank, Validators.maxLength(NAME_MAX_LENGTH)] });
    return new FormGroup({
      nameAr: name(item?.nameAr),
      nameEn: name(item?.nameEn),
      price: new FormControl<number | null>(item?.price ?? null, [Validators.required, Validators.min(1), Validators.max(PRICE_MAX)]),
    });
  });
  protected readonly editing = computed(() => !!this.item());

  protected error(name: 'nameAr' | 'nameEn' | 'price'): string {
    const control = this.form().controls[name];
    const key = errorKey(control, this.submitted());
    return key ? this.t(key, control.errors?.['maxlength'] ?? control.errors?.['min'] ?? control.errors?.['max']) : '';
  }

  protected servicesError(): string {
    return this.submitted() && this.picker().available().length < MIN_SERVICES ? this.t('PACKAGES.MIN_SERVICES') : '';
  }

  /** A package must cost less than its services apart. */
  protected tooExpensive(): boolean {
    const price = this.form().controls.price.value;
    return !!price && !!this.picker().total() && price >= this.picker().total();
  }

  protected saving(): number {
    return this.picker().total() - (this.form().controls.price.value ?? 0);
  }

  protected submit(): void {
    this.submitted.set(true);
    // A stopped service is said so under its box; the server would refuse it.
    if (this.form().invalid || this.servicesError() || this.picker().stopped().length || this.tooExpensive() || this.busy()) return;
    const { nameAr, nameEn, price } = this.form().getRawValue();
    const payload = { nameAr: nameAr.trim(), nameEn: nameEn.trim(), price: price!, serviceIds: this.picker().available() };
    const item = this.item();
    const request = item ? this.service.update(item.id, payload) : this.service.create({ ...payload, branchId: this.branchId() });
    request.subscribe((result) => result && this.done.emit());
  }
}
