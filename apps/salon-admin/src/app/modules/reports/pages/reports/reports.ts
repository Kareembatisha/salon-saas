import { ChangeDetectionStrategy, Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { LoadError } from '@shared/components/load-error/load-error';
import { Skeleton } from '@shared/components/skeleton/skeleton';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { BarChart } from '@shared/components/bar-chart/bar-chart';
import { TableCell } from '@shared/components/data-table/cell.directive';
import { Column, DataTable } from '@shared/components/data-table/data-table';
import { DateField } from '@shared/components/date-field/date-field';
import { ListToolbar } from '@shared/components/list-toolbar/list-toolbar';
import { PageHeader } from '@shared/components/page-header/page-header';
import { SelectField } from '@shared/components/select-field/select-field';
import { StatCard } from '@shared/components/stat-card/stat-card';
import { cairoToday, dayMonth, fromIsoDay, toIsoDay } from '@shared/utils/date';
import { BranchStore } from '../../../../shared/branch/branch.store';
import { dateLabels } from '@shared/core/i18n/date-labels';
import { localizedName } from '@shared/core/i18n/localized-name';
import { translations } from '@shared/core/i18n/translations';
import { PeakHeatmap } from '../../components/peak-heatmap/peak-heatmap';
import { ExportFormat, ReportPeriod, ReportQuery, RevenueGranularity } from '../../model/report.model';
import { ReportsService } from '../../service/reports.service';
import { rangeProblem } from '../../utils/report-range';

@Component({
  selector: 'app-reports',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PeakHeatmap, FormsModule, TranslatePipe, ButtonModule, BarChart, DataTable, TableCell, DateField, ListToolbar, PageHeader, SelectField, StatCard, Skeleton, LoadError],
  templateUrl: './reports.html',
})
export class Reports {
  protected readonly service = inject(ReportsService);
  private readonly branchStore = inject(BranchStore);
  private readonly t = translations();
  private readonly dates = dateLabels();

  protected readonly name = localizedName();
  protected readonly Format = ExportFormat;
  protected readonly Period = ReportPeriod;
  protected readonly today = fromIsoDay(cairoToday());
  /** With thousands separators. */
  protected readonly number = (value: number) => value.toLocaleString('en-US');
  protected readonly period = signal(ReportPeriod.Last30Days);
  protected readonly from = signal<Date | null>(null);
  protected readonly to = signal<Date | null>(null);
  protected readonly periods = computed(() =>
    [ReportPeriod.Today, ReportPeriod.Last7Days, ReportPeriod.Last30Days, ReportPeriod.ThisYear, ReportPeriod.Custom].map((value) => ({
      value,
      label: this.t(`REPORTS.PERIOD_${value}`),
    })),
  );
  protected readonly activeFilters = computed(() => Number(this.period() !== ReportPeriod.Last30Days));
  protected readonly problem = computed(() => (this.period() === ReportPeriod.Custom ? rangeProblem(this.from(), this.to()) : null));
  /** Null while a custom range is not complete. */
  private readonly query = computed<ReportQuery | null>(() => {
    if (this.problem()) return null;
    const custom = this.period() === ReportPeriod.Custom;
    return {
      period: this.period(),
      // The header picks the branch; none means all of them.
      branchId: this.branchStore.selectedId() ?? undefined,
      from: custom ? toIsoDay(this.from())! : undefined,
      to: custom ? toIsoDay(this.to())! : undefined,
    };
  });
  /** The days the figures cover, and what their changes compare with. */
  protected readonly periodLine = computed(() => {
    const data = this.service.data();
    if (!data) return '';
    const { from, to, previousFrom, previousTo } = data.period;
    const previous =
      this.period() === ReportPeriod.ThisYear
        ? this.t('REPORTS.SAME_SPAN_OF', { year: previousFrom.slice(0, 4) })
        : this.dates.range(previousFrom, previousTo);
    return this.t('REPORTS.PERIOD_LINE', { label: this.t(`REPORTS.PERIOD_${this.period()}`), period: this.dates.range(from, to), previous });
  });
  protected readonly revenueChange = computed(() => {
    const value = this.service.data()?.summary.revenueChangePercent ?? null;
    if (value === null) return { text: '', tone: undefined };
    if (!value) return { text: this.t('REPORTS.NO_CHANGE'), tone: undefined };
    const key = `REPORTS.${value > 0 ? 'UP' : 'DOWN'}_VS_${this.period() === ReportPeriod.ThisYear ? 'YEAR' : 'PREVIOUS'}`;
    return { text: this.t(key, { percent: Math.abs(value) }), tone: value > 0 ? ('good' as const) : ('bad' as const) };
  });
  /** For missed bookings a fall is the good news. */
  protected readonly missedChange = computed(() => {
    const value = this.service.data()?.summary.missedRateChange ?? null;
    if (value === null) return { text: '', tone: undefined };
    if (!value) return { text: this.t('REPORTS.NO_CHANGE'), tone: undefined };
    const points = Math.abs(value);
    const amount = points === 1 ? 'ONE' : Number.isInteger(points) && points >= 3 && points <= 10 ? 'FEW' : 'MANY';
    const key = `REPORTS.POINTS_${value > 0 ? 'UP' : 'DOWN'}_${amount}`;
    return { text: this.t(key, { value: points }), tone: value < 0 ? ('good' as const) : ('bad' as const) };
  });
  protected readonly monthly = computed(() => this.service.data()?.revenue.granularity === RevenueGranularity.Monthly);
  protected readonly bars = computed(() =>
    (this.service.data()?.revenue.bars ?? []).map((bar) => {
      const name = this.monthly() ? this.dates.monthName(bar.date) : dayMonth(bar.date);
      return { label: name, axis: name, value: bar.revenue, muted: bar.isClosed };
    }),
  );
  protected readonly branchRows = computed(() => (this.service.data()?.branches ?? []).map((row) => ({ ...row, id: row.branchId })));
  protected readonly barberRows = computed(() => this.service.barbers().map((row) => ({ ...row, id: row.barberId })));
  protected readonly branchColumns = computed<Column[]>(() => [
    { key: 'name', label: this.t('COMMON.BRANCH'), role: 'title', icon: 'pi pi-building' },
    { key: 'money', label: this.t('REPORTS.REVENUE') },
    { key: 'bookingsCount', label: this.t('REPORTS.BOOKINGS') },
    { key: 'missed', label: this.t('REPORTS.MISSED_RATE') },
    { key: 'rating', label: this.t('REPORTS.RATING') },
  ]);
  protected readonly barberColumns = computed<Column[]>(() => [
    { key: 'fullName', label: this.t('BARBERS.BARBER'), role: 'title', icon: 'pi pi-id-card' },
    { key: 'money', label: this.t('REPORTS.REVENUE') },
    { key: 'completedSessions', label: this.t('REPORTS.SESSIONS') },
    { key: 'noShows', label: this.t('REPORTS.NO_SHOWS') },
    { key: 'rating', label: this.t('REPORTS.RATING') },
  ]);

  constructor() {
    effect(() => {
      const query = this.query();
      if (query) untracked(() => this.service.load(query));
    });
  }

  protected pickPeriod(value: unknown): void {
    this.period.set(Number(value) as ReportPeriod);
  }

  protected clearFilters(): void {
    this.period.set(ReportPeriod.Last30Days);
  }

  protected reload(): void {
    const query = this.query();
    if (query) this.service.load(query);
  }

  protected export(format: ExportFormat): void {
    const query = this.query();
    if (query) this.service.export(query, format);
  }
}
