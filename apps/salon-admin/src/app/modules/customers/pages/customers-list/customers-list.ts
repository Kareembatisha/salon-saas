import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { TableCell } from '@shared/components/data-table/cell.directive';
import { Column, DataTable } from '@shared/components/data-table/data-table';
import { ListToolbar } from '@shared/components/list-toolbar/list-toolbar';
import { PageHeader } from '@shared/components/page-header/page-header';
import { StatusBadge } from '@shared/components/status-badge/status-badge';
import { followBranch } from '../../../../shared/branch/follow-branch';
import { dateLabels } from '@shared/core/i18n/date-labels';
import { translations } from '@shared/core/i18n/translations';
import { CustomerTab } from '../../model/customer.model';
import { CustomersService } from '../../service/customers.service';

@Component({
  selector: 'app-customers-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, DataTable, TableCell, ListToolbar, PageHeader, StatusBadge],
  templateUrl: './customers-list.html',
})
export class CustomersList {
  protected readonly service = inject(CustomersService);
  private readonly router = inject(Router);
  private readonly t = translations();

  protected readonly when = dateLabels();
  protected readonly tabs = [
    { key: 'COMMON.ALL', tab: undefined, count: 'allCount' },
    { key: 'CUSTOMERS.VISITED_THIS_MONTH', tab: CustomerTab.VisitedThisMonth, count: 'visitedThisMonthCount' },
    { key: 'CUSTOMERS.MISSED_OFTEN', tab: CustomerTab.HasMissedBookings, count: 'hasMissedBookingsCount' },
    { key: 'CUSTOMERS.NOT_BACK', tab: CustomerTab.NotBackIn60Days, count: 'notBackIn60DaysCount' },
  ];
  /** An empty tab is not an empty salon. */
  protected readonly emptyKey = computed(() => (this.service.query().tab ? 'EMPTY_TAB' : 'EMPTY'));
  protected readonly columns = computed<Column[]>(() => [
    { key: 'fullName', label: this.t('BOOKINGS.CUSTOMER'), role: 'title', icon: 'pi pi-user' },
    { key: 'phoneNumber', label: this.t('CUSTOMERS.PHONE') },
    { key: 'visitsCount', label: this.t('CUSTOMERS.VISITS') },
    { key: 'lastVisit', label: this.t('CUSTOMERS.LAST_VISIT') },
    { key: 'missed', label: this.t('CUSTOMERS.MISSED') },
  ]);

  constructor() {
    followBranch((branchId) => this.service.setFilters({ branchId }));
  }

  protected open(row: { id: number }): void {
    void this.router.navigate(['/customers', row.id]);
  }
}
