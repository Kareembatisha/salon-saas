import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { TableCell } from '@shared/components/data-table/cell.directive';
import { Column, DataTable } from '@shared/components/data-table/data-table';
import { SidePanel } from '@shared/components/side-panel/side-panel';
import { FeedbackService } from '@shared/core/feedback/feedback.service';
import { PageHeader } from '@shared/components/page-header/page-header';
import { StatCard } from '@shared/components/stat-card/stat-card';
import { HasPermission } from '../../../../shared/auth/has-permission.directive';
import { PERMISSIONS } from '../../../../shared/auth/permissions';
import { followBranch } from '../../../../shared/branch/follow-branch';
import { dateLabels } from '@shared/core/i18n/date-labels';
import { translations } from '@shared/core/i18n/translations';
import { RefundRow } from '../../model/card-refund.model';
import { CardRefundsService } from '../../service/card-refunds.service';

@Component({
  selector: 'app-card-refunds-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, ButtonModule, DataTable, TableCell, PageHeader, SidePanel, StatCard, HasPermission],
  templateUrl: './card-refunds-list.html',
  styleUrl: './card-refunds-list.scss',
})
export class CardRefundsList {
  protected readonly service = inject(CardRefundsService);
  private readonly t = translations();
  private readonly router = inject(Router);
  private readonly feedback = inject(FeedbackService);

  protected readonly can = PERMISSIONS.Booking;
  protected readonly when = dateLabels();
  protected readonly columns = computed<Column[]>(() => [
    { key: 'booking', label: this.t('BOOKINGS.BOOKING'), role: 'title' },
    { key: 'customer', label: this.t('BOOKINGS.CUSTOMER') },
    { key: 'amount', label: this.t('BOOKINGS.AMOUNT') },
    { key: 'failedAt', label: this.t('REFUNDS.FAILED_AT') },
  ]);
  /** The refund shown in the side panel: one with no booking page to go to. */
  protected readonly chosen = signal<RefundRow | null>(null);
  /** The number is isolated, or Arabic words before it push the # to the wrong side. */
  protected readonly panelHeading = computed(() => `${this.t('REFUNDS.PANEL_TITLE')} \u2068#${this.chosen()?.bookingNumber ?? ''}\u2069`);

  constructor() {
    followBranch((branchId) => this.service.setFilters({ branchId }));
  }

  protected open(refund: RefundRow): void {
    // Opened under this section, so the sidebar and the back button stay here.
    if (refund.canOpenBooking) void this.router.navigate(['/card-refunds', refund.bookingId]);
    else this.chosen.set(refund);
  }

  protected async retry(paymentId: number): Promise<void> {
    if (await this.feedback.confirm(this.t('BOOKINGS.RETRY_REFUND'), this.t('BOOKINGS.RETRY_REFUND_HINT'))) {
      this.settle(this.service.retry(paymentId));
    }
  }

  protected async markRefunded(paymentId: number): Promise<void> {
    if (await this.feedback.confirm(this.t('BOOKINGS.MARK_REFUNDED'), this.t('BOOKINGS.MARK_REFUNDED_HINT'))) {
      this.settle(this.service.markRefunded(paymentId));
    }
  }

  private settle(request: ReturnType<CardRefundsService['retry']>): void {
    request.subscribe((result) => {
      if (result) this.chosen.set(null);
    });
  }
}
