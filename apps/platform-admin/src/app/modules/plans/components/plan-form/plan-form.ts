import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal, output, signal } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { FormActions } from '@shared/components/form-actions/form-actions';
import { TextField } from '@shared/components/text-field/text-field';
import { errorKey, notBlank } from '@shared/validators/form-error';
import { parsePrice, toPriceText } from '@shared/utils/price';
import { PLAN_FEATURES, PLAN_NAME_MAX_LENGTH, Plan, PlanPayload } from '../../model/plan.model';
import { PlansService } from '../../service/plans.service';
import { toLimit } from '../../utils/plan-form';

/** A price above zero, in either kind of digits. */
const price: ValidatorFn = (control: AbstractControl) => {
  const value = parsePrice(toPriceText(control.value ?? ''));
  return control.value && !(value && value > 0) ? { price: true } : null;
};
const limit: ValidatorFn = (control: AbstractControl) => (toLimit(control.value ?? '') === undefined ? { limit: true } : null);

/** A new plan, or one being edited. Recreated each time the panel opens. */
@Component({
  selector: 'app-plan-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, TranslatePipe, FormActions, TextField],
  templateUrl: './plan-form.html',
})
export class PlanForm {
  private readonly service = inject(PlansService);

  readonly plan = input<Plan | null>(null);
  readonly done = output<void>();

  protected readonly features = PLAN_FEATURES;
  protected readonly busy = this.service.busy;
  protected readonly editing = computed(() => !!this.plan());
  protected readonly submitted = signal(false);
  protected readonly form = linkedSignal(() => {
    const plan = this.plan();
    const text = (value: string, ...validators: ValidatorFn[]) => new FormControl(value, { nonNullable: true, validators });
    const flag = (value: boolean) => new FormControl(value, { nonNullable: true });
    const name = [Validators.required, notBlank, Validators.maxLength(PLAN_NAME_MAX_LENGTH)];
    return new FormGroup({
      nameAr: text(plan?.nameAr ?? '', ...name),
      nameEn: text(plan?.nameEn ?? '', ...name),
      monthlyPrice: text(plan ? String(plan.monthlyPrice) : '', Validators.required, price),
      yearlyPrice: text(plan ? String(plan.yearlyPrice) : '', Validators.required, price),
      maxBranches: text(String(plan?.maxBranches ?? ''), limit),
      maxBarbers: text(String(plan?.maxBarbers ?? ''), limit),
      offers: flag(plan?.offers ?? false),
      coupons: flag(plan?.coupons ?? false),
      points: flag(plan?.points ?? false),
      export: flag(plan?.export ?? false),
      branchComparison: flag(plan?.branchComparison ?? false),
    });
  });

  protected error(name: 'nameAr' | 'nameEn' | 'monthlyPrice' | 'yearlyPrice' | 'maxBranches' | 'maxBarbers'): string {
    return errorKey(this.form().controls[name], this.submitted());
  }

  protected submit(): void {
    this.submitted.set(true);
    if (this.form().invalid || this.busy()) return;
    const value = this.form().getRawValue();
    const payload: PlanPayload = {
      ...value,
      nameAr: value.nameAr.trim(),
      nameEn: value.nameEn.trim(),
      monthlyPrice: parsePrice(toPriceText(value.monthlyPrice))!,
      yearlyPrice: parsePrice(toPriceText(value.yearlyPrice))!,
      maxBranches: toLimit(value.maxBranches) ?? null,
      maxBarbers: toLimit(value.maxBarbers) ?? null,
    };
    const plan = this.plan();
    const request = plan ? this.service.update(plan.id, payload) : this.service.create(payload);
    request.subscribe((result) => result && this.done.emit());
  }
}
