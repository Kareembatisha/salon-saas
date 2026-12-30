import { ChangeDetectionStrategy, Component, computed, effect, inject, input, linkedSignal, output, signal, untracked, viewChild } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { DateField } from '@shared/components/date-field/date-field';
import { FormActions } from '@shared/components/form-actions/form-actions';
import { ImageUpload } from '@shared/components/image-upload/image-upload';
import { TextField } from '@shared/components/text-field/text-field';
import { SelectField } from '@shared/components/select-field/select-field';
import { cairoToday, fromIsoDay, toIsoDay } from '@shared/utils/date';
import { BranchStore } from '../../../../shared/branch/branch.store';
import { localizedName } from '@shared/core/i18n/localized-name';
import { errorKey, notBlank } from '@shared/validators/form-error';
import { translations } from '@shared/core/i18n/translations';
import { ServicePicker } from '../../../services/components/service-picker/service-picker';
import { BOOKINGS_MAX, IMAGE_MAX_MB, NAME_MAX_LENGTH, OfferListItem, PRICE_MAX } from '../../model/offer.model';
import { OffersService } from '../../service/offers.service';

@Component({
  selector: 'app-offer-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, FormsModule, TranslatePipe, DateField, FormActions, ImageUpload, TextField, ServicePicker, SelectField],
  templateUrl: './offer-form.html',
})
export class OfferForm {
  private readonly service = inject(OffersService);
  private readonly t = translations();
  private readonly branchStore = inject(BranchStore);
  private readonly localName = localizedName();

  readonly offer = input<OfferListItem | null>(null);
  readonly branchId = input.required<number>();
  readonly branchName = input('');
  /** A new offer started from this one, for another branch. */
  readonly copyFrom = input<OfferListItem | null>(null);
  readonly done = output<void>();

  private readonly picker = viewChild.required(ServicePicker);
  protected readonly busy = this.service.busy;
  protected readonly maxMb = IMAGE_MAX_MB;
  protected readonly submitted = signal(false);
  /** Reset whenever another offer is edited. */
  protected readonly removeImage = linkedSignal<OfferListItem | null, boolean>({ source: this.offer, computation: () => false });
  protected readonly serviceIds = linkedSignal(() => this.offer()?.services.map((s) => s.serviceId) ?? []);
  /** An offer cannot move between branches, so the copy asks for another one. */
  protected readonly otherBranches = computed(() =>
    this.branchStore
      .branches()
      .filter((branch) => branch.id !== this.copyFrom()?.branchId)
      .map((branch) => ({ value: branch.id, label: this.localName({ nameAr: branch.name.ar, nameEn: branch.name.en }) })),
  );
  protected readonly copyBranch = linkedSignal(() => Number(this.otherBranches()[0]?.value ?? 0));
  protected readonly targetBranch = computed(() => (this.copyFrom() ? this.copyBranch() : this.branchId()));
  protected readonly form = linkedSignal(() => {
    const offer = this.offer();
    const source = offer ?? this.copyFrom();
    const today = cairoToday();
    const name = (value = '') =>
      new FormControl(value, { nonNullable: true, validators: [Validators.required, notBlank, Validators.maxLength(NAME_MAX_LENGTH)] });
    return new FormGroup({
      image: new FormControl<File | null>(null),
      nameAr: name(source?.nameAr),
      nameEn: name(source?.nameEn),
      startDate: new FormControl<Date | null>(fromIsoDay(offer ? offer.startDate : this.copyFrom() ? today : undefined), Validators.required),
      endDate: new FormControl<Date | null>(fromIsoDay(offer || (source?.endDate ?? '') >= today ? source?.endDate : undefined)),
      maxBookings: new FormControl<number | null>(source?.maxBookings ?? null, [Validators.min(1), Validators.max(BOOKINGS_MAX)]),
      price: new FormControl<number | null>(offer?.price ?? null, [Validators.required, Validators.min(1), Validators.max(PRICE_MAX)]),
    });
  });
  protected readonly editing = computed(() => !!this.offer());
  /** A new offer cannot start in the past; a running one keeps its own date. */
  protected readonly earliestStart = computed(() => (this.editing() ? null : fromIsoDay(cairoToday())));
  protected readonly currentImage = computed(() => (this.removeImage() ? '' : (this.offer()?.imageUrl ?? '')));

  constructor() {
    // The same services are ticked to start with; the picker shows only what the branch sells.
    effect(() => {
      const source = this.copyFrom();
      this.copyBranch();
      untracked(() => source && this.serviceIds.set(source.services.map((s) => s.serviceId)));
    });
  }

  protected error(name: 'nameAr' | 'nameEn' | 'startDate' | 'maxBookings' | 'price'): string {
    const control = this.form().controls[name];
    const key = errorKey(control, this.submitted());
    return key ? this.t(key, control.errors?.['maxlength'] ?? control.errors?.['min'] ?? control.errors?.['max']) : '';
  }

  protected servicesError(): string {
    return this.submitted() && !this.picker().available().length ? this.t('OFFERS.MIN_SERVICES') : '';
  }

  protected startsInPast(): boolean {
    const start = toIsoDay(this.form().controls.startDate.value);
    return !this.editing() && !!start && start < cairoToday();
  }

  protected endsEarly(): boolean {
    const { startDate, endDate } = this.form().getRawValue();
    return !!startDate && !!endDate && endDate < startDate;
  }

  protected tooExpensive(): boolean {
    const price = this.form().controls.price.value;
    return !!price && !!this.picker().total() && price >= this.picker().total();
  }

  protected savingPercent(): number {
    const price = this.form().controls.price.value;
    const total = this.picker().total();
    return price && total > price ? Math.round((1 - price / total) * 100) : 0;
  }

  protected submit(): void {
    this.submitted.set(true);
    // A stopped service is said so under its box; the server would refuse it.
    const blocked = this.servicesError() || this.picker().stopped().length || this.startsInPast() || this.endsEarly() || this.tooExpensive();
    if (this.form().invalid || blocked || this.busy()) return;
    const value = this.form().getRawValue();
    const payload = {
      nameAr: value.nameAr.trim(),
      nameEn: value.nameEn.trim(),
      serviceIds: this.picker().available(),
      price: value.price!,
      startDate: toIsoDay(value.startDate)!,
      endDate: toIsoDay(value.endDate),
      maxBookings: value.maxBookings,
      image: value.image,
    };
    const offer = this.offer();
    const request = offer
      ? this.service.update(offer.id, { ...payload, removeImage: this.removeImage() })
      : this.service.create({ ...payload, branchId: this.targetBranch() });
    request.subscribe((result) => result && this.done.emit());
  }
}
