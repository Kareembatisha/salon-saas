import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { TableCell } from '@shared/components/data-table/cell.directive';
import { Column, DataTable } from '@shared/components/data-table/data-table';
import { FilterDate } from '@shared/components/filter-date/filter-date';
import { ListToolbar } from '@shared/components/list-toolbar/list-toolbar';
import { PageHeader } from '@shared/components/page-header/page-header';
import { SidePanel } from '@shared/components/side-panel/side-panel';
import { StatusBadge } from '@shared/components/status-badge/status-badge';
import { dateLabels } from '@shared/core/i18n/date-labels';
import { localizedName } from '@shared/core/i18n/localized-name';
import { translations } from '@shared/core/i18n/translations';
import { fromIsoDay, toIsoDay } from '@shared/utils/date';
import { InvoicePanel } from '../../components/invoice-panel/invoice-panel';
import { Invoice, InvoiceStatus } from '../../model/invoice.model';
import { InvoicesService } from '../../service/invoices.service';
import { invoiceTone } from '../../utils/invoice-look';

@Component({
  selector: 'app-invoices-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe, TranslatePipe, DataTable, TableCell, FilterDate, ListToolbar, PageHeader, SidePanel, StatusBadge, InvoicePanel],
  templateUrl: './invoices-list.html',
})
export class InvoicesList {
  protected readonly service = inject(InvoicesService);
  private readonly t = translations();

  protected readonly name = localizedName();
  protected readonly when = dateLabels();
  protected readonly tone = invoiceTone;
  protected readonly tabs = [
    { status: undefined, label: 'COMMON.ALL', count: undefined },
    { status: InvoiceStatus.Paid, label: 'INVOICES.STATUS_1', count: 'paidCount' },
    { status: InvoiceStatus.Pending, label: 'INVOICES.STATUS_0', count: 'pendingCount' },
    { status: InvoiceStatus.Failed, label: 'INVOICES.STATUS_2', count: 'failedCount' },
  ];
  protected readonly columns = computed<Column[]>(() => [
    { key: 'number', label: this.t('INVOICES.INVOICE') },
    { key: 'salon', label: this.t('INVOICES.SALON'), role: 'title', icon: 'pi pi-building' },
    { key: 'plan', label: this.t('INVOICES.PLAN') },
    { key: 'amount', label: this.t('INVOICES.AMOUNT') },
    { key: 'method', label: this.t('INVOICES.METHOD') },
    { key: 'date', label: this.t('INVOICES.DATE') },
    { key: 'status', label: this.t('COMMON.STATUS'), role: 'badge' },
  ]);
  /** The invoice whose panel is open. */
  protected readonly opened = signal<number | null>(null);

  protected readonly openedNumber = computed(() => this.service.rows().find((row) => row.id === this.opened())?.number ?? '');

  protected readonly from = computed(() => fromIsoDay(this.service.query().from));
  protected readonly to = computed(() => fromIsoDay(this.service.query().to));
  protected readonly activeFilters = computed(() => [this.service.query().from, this.service.query().to].filter(Boolean).length);

  constructor() {
    this.service.setFilters({ status: undefined, search: undefined, from: undefined, to: undefined });
  }

  protected count(key: string | undefined): number {
    return key ? this.service.extra(key) : this.tabs.reduce((sum, tab) => sum + (tab.count ? this.service.extra(tab.count) : 0), 0);
  }

  protected filterDate(key: 'from' | 'to', date: Date | null): void {
    this.service.setFilters({ [key]: toIsoDay(date) ?? undefined });
  }

  protected clearFilters(): void {
    this.service.setFilters({ from: undefined, to: undefined });
  }

  protected clear(): void {
    this.service.setFilters({ search: undefined, from: undefined, to: undefined });
  }

  protected open(invoice: Invoice): void {
    this.opened.set(invoice.id);
  }
}
