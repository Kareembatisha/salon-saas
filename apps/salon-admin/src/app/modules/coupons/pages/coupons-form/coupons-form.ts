import { ChangeDetectionStrategy, Component, effect, inject, input, signal, untracked } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { DateField } from '@shared/components/date-field/date-field';
import { FormActions } from '@shared/components/form-actions/form-actions';
import { PageHeader } from '@shared/components/page-header/page-header';
import { TextField } from '@shared/components/text-field/text-field';
import { toIsoDay } from '@shared/utils/date';
import { errorKey } from '@shared/validators/form-error';
import { branchOptions } from '../../../../shared/branch/branch-options';
import { dateLabels } from '@shared/core/i18n/date-labels';
import { translations } from '@shared/core/i18n/translations';
import { AuthService } from '@shared/modules/auth/service/auth.service';
import { DiscountType } from '../../model/coupon.model';
import { CouponsService } from '../../service/coupons.service';
import { CouponForm, createCouponForm, toCouponPayload } from '../../utils/coupon-form';

type Field = Exclude<keyof CouponForm['controls'], 'discountType' | 'firstBookingOnly' | 'allBranches' | 'branchIds'>;

@Component({
  selector: 'app-coupons-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, TranslatePipe, ButtonModule, ToggleSwitchModule, DateField, FormActions, PageHeader, TextField],
  templateUrl: './coupons-form.html',
})
export class CouponsForm {
  private readonly service = inject(CouponsService);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly t = translations();
  private readonly dates = dateLabels();

  /** Absent on /coupons/new. */
  readonly id = input<string>();

  protected readonly DiscountType = DiscountType;
  protected readonly canUseAll = this.auth.allBranches;
  protected readonly branches = branchOptions();
  protected readonly busy = this.service.busy;
  protected readonly submitted = signal(false);
  protected readonly form = signal<CouponForm | null>(null);

  constructor() {
    effect(() => {
      const id = this.id();
      untracked(() => {
        if (!id) return this.form.set(createCouponForm(this.canUseAll()));
        this.service.byId(Number(id)).subscribe(({ data }) => data && this.form.set(createCouponForm(this.canUseAll(), data)));
      });
    });
  }

  protected error(form: CouponForm, name: Field): string {
    const control = form.controls[name];
    const key = errorKey(control, this.submitted());
    return key ? this.t(key, Object.values(control.errors!)[0]) : '';
  }

  protected ruleError(form: CouponForm): string {
    return this.submitted() && form.errors ? this.t('VALIDATION.' + Object.keys(form.errors)[0]) : '';
  }

  protected pickBranch(form: CouponForm, id: number, checked: boolean): void {
    const ids = form.controls.branchIds.value;
    form.controls.branchIds.setValue(checked ? [...ids, id] : ids.filter((item) => item !== id));
  }

  /** «كيف يُقرأ»: the coupon in words, following what is typed. */
  protected summary(form: CouponForm): string[] {
    const value = form.getRawValue();
    if (!value.code && !value.discountValue) return [this.t('COUPONS.PREVIEW_EMPTY')];
    const percent = value.discountType === DiscountType.Percent;
    const money = (amount: number) => this.t('COMMON.MONEY', { amount });
    const discount = value.discountValue ? (percent ? value.discountValue + '%' : money(value.discountValue)) : '—';
    const lines = [`${value.code.toUpperCase() || '—'} · ${discount}`];
    if (value.discountValue) {
      lines.push(
        percent && value.maxDiscountAmount
          ? this.t('COUPONS.SAYS_CAPPED', { discount, max: money(value.maxDiscountAmount) })
          : this.t('COUPONS.SAYS_DISCOUNT', { discount }),
      );
    }
    if (value.minOrderAmount) lines.push(this.t('COUPONS.SAYS_MIN', { min: money(value.minOrderAmount) }));
    if (value.firstBookingOnly) lines.push(this.t('COUPONS.FIRST_ONLY'));
    if (value.startDate) {
      const day = (date: Date) => this.dates.full(toIsoDay(date)!);
      const from = day(value.startDate);
      lines.push(value.endDate ? this.t('COUPONS.SAYS_BETWEEN', { from, to: day(value.endDate) }) : this.t('COUPONS.SAYS_FROM', { from }));
    }
    if (value.perCustomerLimit) lines.push(this.t('COUPONS.SAYS_PER_CUSTOMER', { count: value.perCustomerLimit }));
    lines.push(
      value.allBranches
        ? this.t('COUPONS.ALL_BRANCHES')
        : this.branches()
            .filter((branch) => value.branchIds.includes(+branch.value))
            .map((branch) => branch.label)
            .join('، '),
    );
    return lines.filter(Boolean);
  }

  protected back(): void {
    void this.router.navigateByUrl('/coupons');
  }

  protected submit(form: CouponForm): void {
    this.submitted.set(true);
    if (form.invalid || this.busy()) return;
    const id = this.id();
    const payload = toCouponPayload(form);
    const request = id ? this.service.update(Number(id), payload) : this.service.create(payload);
    request.subscribe((result) => result && this.back());
  }
}
