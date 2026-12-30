import { AuthGateway } from '@shared/core/auth/auth-gateway';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { TableCell } from '@shared/components/data-table/cell.directive';
import { Column, DataTable } from '@shared/components/data-table/data-table';
import { FilterSelect } from '@shared/components/filter-select/filter-select';
import { ListToolbar } from '@shared/components/list-toolbar/list-toolbar';
import { PageHeader } from '@shared/components/page-header/page-header';
import { SidePanel } from '@shared/components/side-panel/side-panel';
import { StatusBadge } from '@shared/components/status-badge/status-badge';
import { FeedbackService } from '@shared/core/feedback/feedback.service';
import { HasPermission } from '../../../../shared/auth/has-permission.directive';
import { PERMISSIONS } from '../../../../shared/auth/permissions';
import { BranchStore } from '../../../../shared/branch/branch.store';
import { followBranch } from '../../../../shared/branch/follow-branch';
import { localizedName } from '@shared/core/i18n/localized-name';
import { statusOptions } from '../../../../shared/i18n/status-options';
import { translations } from '@shared/core/i18n/translations';
import { BarberForm } from '../../components/barber-form/barber-form';
import { BarberLeaves } from '../../components/barber-leaves/barber-leaves';
import { BarbersTabs } from '../../components/barbers-tabs/barbers-tabs';
import { BarberListItem } from '../../model/barber.model';
import { BarbersService } from '../../service/barbers.service';
import { RowAction } from '@shared/components/row-action/row-action';

@Component({
  selector: 'app-barbers-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RowAction, TranslatePipe, ButtonModule, DataTable, TableCell, FilterSelect, ListToolbar,
    PageHeader, SidePanel, StatusBadge, HasPermission, BarberForm, BarberLeaves, BarbersTabs,
  ],
  templateUrl: './barbers-list.html',
  styleUrl: './barbers-list.scss',
})
export class BarbersList {
  private readonly auth = inject(AuthGateway);
  protected readonly canRemove = this.auth.hasAnyPermission([PERMISSIONS.Barber.Delete]);
  protected readonly canEdit = this.auth.hasAnyPermission([PERMISSIONS.Barber.Edit]);
  protected readonly canSchedule = this.auth.hasAnyPermission([PERMISSIONS.Barber.Schedule]);
  protected readonly service = inject(BarbersService);
  private readonly feedback = inject(FeedbackService);
  protected readonly branchStore = inject(BranchStore);
  private readonly t = translations();

  protected readonly can = PERMISSIONS.Barber;
  protected readonly name = localizedName();
  protected readonly statuses = statusOptions();
  /** Undefined: panel closed. Null: a new barber. */
  protected readonly editing = signal<number | null | undefined>(undefined);
  protected readonly onLeaves = signal(false);
  protected readonly editingName = computed(() => this.service.rows().find((row) => row.id === this.editing())?.fullName ?? '');
  protected readonly columns = computed<Column[]>(() => [
    { key: 'fullName', label: this.t('BARBERS.BARBER'), role: 'title' },
    { key: 'phone', label: this.t('BARBERS.PHONE') },
    { key: 'branch', label: this.t('COMMON.BRANCH') },
    { key: 'status', label: this.t('COMMON.STATUS'), role: 'badge' },
    { key: 'actions', label: '', role: 'actions' },
  ]);

  constructor() {
    followBranch((branchId) => this.service.setFilters({ branchId }));
  }

  protected open(id: number | null): void {
    this.onLeaves.set(false);
    this.editing.set(id);
  }

  protected statusValue(): string | undefined {
    const { isActive } = this.service.query();
    return isActive === undefined ? undefined : isActive ? 'active' : 'inactive';
  }

  protected filterStatus(value: unknown): void {
    this.service.setFilters({ isActive: value === undefined ? undefined : value === 'active' });
  }

  protected toggle(barber: BarberListItem): void {
    this.service.toggleStatus(barber).subscribe();
  }

  protected async remove(barber: BarberListItem): Promise<void> {
    if (await this.feedback.confirmDelete(barber.fullName)) this.service.delete(barber.id).subscribe();
  }

  protected async removeMany(ids: number[]): Promise<void> {
    const what = this.t('COMMON.SELECTED_ITEMS', { count: ids.length });
    if (await this.feedback.confirmDelete(what)) this.service.deleteMany(ids).subscribe();
  }

  protected readonly isOff = (row: { isActive: boolean }) => !row.isActive;
}
