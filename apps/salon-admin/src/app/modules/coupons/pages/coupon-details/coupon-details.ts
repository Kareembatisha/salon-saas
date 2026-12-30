import { translations } from '@shared/core/i18n/translations';
import { LoadError } from '@shared/components/load-error/load-error';
import { ChangeDetectionStrategy, Component, effect, inject, input, signal, untracked } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { PageHeader } from '@shared/components/page-header/page-header';
import { StatusBadge } from '@shared/components/status-badge/status-badge';
import { FeedbackService } from '@shared/core/feedback/feedback.service';
import { HasPermission } from '../../../../shared/auth/has-permission.directive';
import { PERMISSIONS } from '../../../../shared/auth/permissions';
import { dateLabels } from '@shared/core/i18n/date-labels';
import { localizedName } from '@shared/core/i18n/localized-name';
import { CouponDetails as Coupon, CouponStatus, DiscountType } from '../../model/coupon.model';
import { CouponsService } from '../../service/coupons.service';

@Component({
  selector: 'app-coupon-details',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TranslatePipe, ButtonModule, PageHeader, StatusBadge, HasPermission, LoadError],
  templateUrl: './coupon-details.html',
})
export class CouponDetails {
  private readonly t = translations();
  private readonly service = inject(CouponsService);
  private readonly feedback = inject(FeedbackService);
  private readonly router = inject(Router);

  readonly id = input.required<string>();

  protected readonly can = PERMISSIONS.Coupon;
  protected readonly canSeeBookings = PERMISSIONS.Booking.View;
  protected readonly Type = DiscountType;
  protected readonly Status = CouponStatus;
  protected readonly name = localizedName();
  protected readonly dates = dateLabels();
  protected readonly tones = ['success', 'warning', 'neutral', 'neutral', 'danger'] as const;
  protected readonly coupon = signal<Coupon | null>(null);
  protected readonly failed = signal(false);

  constructor() {
    effect(() => {
      this.id();
      untracked(() => this.load());
    });
  }

  protected load(): void {
    this.failed.set(false);
    this.service.byId(Number(this.id())).subscribe({
      next: ({ data }) => this.coupon.set(data),
      error: () => this.failed.set(true),
    });
  }

  protected async toggle(coupon: Coupon): Promise<void> {
    if (!coupon.stoppedAt && !(await this.feedback.confirm(this.t('COUPONS.STOP_TITLE'), this.t('COUPONS.STOP_BODY', { code: coupon.code }), 'COUPONS.STOP'))) return;
    this.service.toggleStatus(coupon).subscribe((result) => result && this.load());
  }

  protected async remove(coupon: Coupon): Promise<void> {
    if (!(await this.feedback.confirmDelete(coupon.code))) return;
    this.service.delete(coupon.id).subscribe((result) => result && this.router.navigate(['/coupons']));
  }
}
