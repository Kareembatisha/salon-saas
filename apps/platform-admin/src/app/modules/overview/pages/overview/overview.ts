import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { Bar, BarChart } from '@shared/components/bar-chart/bar-chart';
import { LoadError } from '@shared/components/load-error/load-error';
import { PageHeader } from '@shared/components/page-header/page-header';
import { RowAction } from '@shared/components/row-action/row-action';
import { SidePanel } from '@shared/components/side-panel/side-panel';
import { Skeleton } from '@shared/components/skeleton/skeleton';
import { StatusBadge } from '@shared/components/status-badge/status-badge';
import { dateLabels } from '@shared/core/i18n/date-labels';
import { localizedName } from '@shared/core/i18n/localized-name';
import { cairoToday } from '@shared/utils/date';
import { DaysLeft } from '../../../salons/components/days-left/days-left';
import { RejectForm } from '../../../salons/components/reject-form/reject-form';
import { SalonListItem, SalonStatus } from '../../../salons/model/salon.model';
import { SalonActions } from '../../../salons/service/salon-actions.service';
import { SalonsService } from '../../../salons/service/salons.service';
import { dayForm, daysBetween } from '../../../salons/utils/days';
import { salonStatusKey, salonTone } from '../../../salons/utils/salon-status';
import { OverviewService } from '../../service/overview.service';
import { lastAndChange, statusGroups } from '../../utils/overview-numbers';

@Component({
  selector: 'app-overview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe, RouterLink, TranslatePipe, BarChart, LoadError, PageHeader, Skeleton, StatusBadge, RowAction, SidePanel, DaysLeft, RejectForm],
  templateUrl: './overview.html',
  styleUrl: './overview.scss',
})
export class Overview {
  protected readonly service = inject(OverviewService);
  protected readonly salons = inject(SalonsService);
  private readonly actions = inject(SalonActions);
  /** The request being refused, while its panel is open. */
  protected readonly rejecting = signal<SalonListItem | null>(null);
  protected readonly name = localizedName();
  protected readonly when = dateLabels();
  protected readonly tone = salonTone;
  protected readonly statusKey = salonStatusKey;
  protected readonly Status = SalonStatus;
  protected readonly today = `${cairoToday()}T12:00:00Z`;

  protected readonly atRisk = computed(() => this.service.statistics()?.atRiskSalons ?? []);
  protected readonly groups = computed(() => statusGroups(this.service.statistics()?.salonsByStatus ?? []));
  protected readonly total = computed(() => this.groups().reduce((sum, group) => sum + group.count, 0));
  protected readonly pending = computed(() => this.groups().find((group) => group.key === 'PENDING')?.count ?? 0);
  protected readonly revenue = computed(() => lastAndChange(this.service.statistics()?.revenueByMonth.map((item) => item.amount) ?? []));
  protected readonly bookings = computed(() => lastAndChange(this.service.statistics()?.bookingsByMonth.map((item) => item.count) ?? []));
  protected readonly lastMonth = computed(() => this.monthName(this.service.statistics()?.revenueByMonth.at(-2)?.month));

  /** The bars' own translations follow the language through `monthName`. */
  protected readonly bars = computed<Bar[]>(() => {
    const months = this.service.statistics()?.revenueByMonth ?? [];
    return months.map((item, index) => ({
      label: this.monthName(item.month),
      axis: this.monthName(item.month),
      value: item.amount,
      current: index === months.length - 1,
      past: index !== months.length - 1,
    }));
  });

  constructor() {
    this.service.load();
  }

  protected ago(salon: SalonListItem) {
    const days = Math.max(0, daysBetween(salon.createdAt, new Date()));
    return { days, form: dayForm(days) };
  }

  protected async approve(salon: SalonListItem): Promise<void> {
    if (await this.actions.approve(salon)) this.service.load();
  }

  protected rejected(done: boolean): void {
    this.rejecting.set(null);
    if (done) this.service.load();
  }

  private monthName(month: string | undefined): string {
    return month ? this.when.monthName(`${month}-01`) : '';
  }
}
