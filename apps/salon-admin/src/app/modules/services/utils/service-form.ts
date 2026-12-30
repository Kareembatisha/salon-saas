import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { notBlank } from '@shared/validators/form-error';
import { NAME_MAX_LENGTH, ServiceDetails, ServicePayload } from '../model/service.model';
import { duration, price } from './service-price';

export type ServiceForm = ReturnType<typeof createServiceForm>;

/** One pricing row per branch the user works with, filled from the service when editing. */
export function createServiceForm(branchIds: number[], service?: ServiceDetails) {
  const name = (value = '') =>
    new FormControl(value, { nonNullable: true, validators: [Validators.required, notBlank, Validators.maxLength(NAME_MAX_LENGTH)] });
  return new FormGroup({
    nameAr: name(service?.nameAr),
    nameEn: name(service?.nameEn),
    branches: new FormArray(
      branchIds.map((branchId) => {
        const priced = service?.branches.find((branch) => branch.branchId === branchId);
        return new FormGroup({
          branchId: new FormControl(branchId, { nonNullable: true }),
          durationMinutes: new FormControl<number | null>(priced?.durationMinutes ?? null, duration),
          price: new FormControl<number | null>(priced?.price ?? null, price),
          isActive: new FormControl(priced?.isPriced ? priced.isActive : true, { nonNullable: true }),
        });
      }),
    ),
  });
}

export function toServicePayload(form: ServiceForm): ServicePayload {
  const { nameAr, nameEn, branches } = form.getRawValue();
  return {
    nameAr: nameAr.trim(),
    nameEn: nameEn.trim(),
    branches: branches.map((branch) => ({ ...branch, durationMinutes: Number(branch.durationMinutes), price: Number(branch.price) })),
  };
}
