import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { TableCell } from '@shared/components/data-table/cell.directive';
import { Column, DataTable } from '@shared/components/data-table/data-table';
import { FilterSelect } from '@shared/components/filter-select/filter-select';
import { ListToolbar } from '@shared/components/list-toolbar/list-toolbar';
import { PageHeader } from '@shared/components/page-header/page-header';
import { RowAction } from '@shared/components/row-action/row-action';
import { SidePanel } from '@shared/components/side-panel/side-panel';
import { StatCard } from '@shared/components/stat-card/stat-card';
import { StatusBadge } from '@shared/components/status-badge/status-badge';
import { StatusSwitch } from '@shared/components/status-switch/status-switch';
import { AuthGateway } from '@shared/core/auth/auth-gateway';
import { FeedbackService } from '@shared/core/feedback/feedback.service';
import { HasPermission } from '../../../../shared/auth/has-permission.directive';
import { PERMISSIONS } from '../../../../shared/auth/permissions';
import { followBranch } from '../../../../shared/branch/follow-branch';
import { localizedName } from '@shared/core/i18n/localized-name';
import { statusOptions } from '../../../../shared/i18n/status-options';
import { translations } from '@shared/core/i18n/translations';
import { ChairForm } from '../../components/chair-form/chair-form';
import { Chair } from '../../model/chair.model';
import { ChairsService } from '../../service/chairs.service';

@Component({
  selector: 'app-chairs-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RowAction, TranslatePipe, ButtonModule, DataTable, TableCell, FilterSelect, ListToolbar,
    PageHeader, SidePanel, StatCard, StatusBadge, StatusSwitch, HasPermission, ChairForm,
  ],
  templateUrl: './chairs-list.html',
})
export class ChairsList {
  protected readonly service = inject(ChairsService);
  private readonly feedback = inject(FeedbackService);
  private readonly auth = inject(AuthGateway);
  protected readonly can = PERMISSIONS.Chair;
  protected readonly canEdit = this.auth.hasAnyPermission([PERMISSIONS.Chair.Edit]);
  protected readonly canToggle = this.auth.hasAnyPermission([PERMISSIONS.Chair.ToggleStatus]);
  protected readonly name = localizedName();
  protected readonly statuses = statusOptions();

  private readonly t = translations();
  protected readonly columns = computed<Column[]>(() => [
    { key: 'name', label: this.t('CHAIRS.CHAIR'), role: 'title', icon: 'sp-icon-chair' },
    { key: 'branch', label: this.t('COMMON.BRANCH') },
    { key: 'status', label: this.t('CHAIRS.BOOKABLE'), role: 'badge' },
    { key: 'actions', label: '', role: 'actions' },
  ]);

  /** `undefined` closed, `null` a new chair. */
  protected readonly editing = signal<Chair | null | undefined>(undefined);

  /**
   * Chairs that are the only bookable one of their branch: they can be neither
   * stopped nor deleted. Empty when the list cannot tell (a search, or more pages).
   */
  protected readonly lastOfBranch = computed(() => {
    const { branchId, search } = this.service.query();
    if (search) return new Set<number>();
    const active = this.service.rows().filter((chair) => chair.isActive);
    if (branchId !== undefined) return new Set(this.service.extra('active') === 1 ? active.map((chair) => chair.id) : []);
    if ((this.service.meta()?.totalPages ?? 1) > 1) return new Set<number>();
    const alone = active.filter((chair) => active.filter((other) => other.branchId === chair.branchId).length === 1);
    return new Set(alone.map((chair) => chair.id));
  });

  constructor() {
    followBranch((branchId) => this.service.setFilters({ branchId }));
  }

  protected statusValue(): string | undefined {
    const { isActive } = this.service.query();
    return isActive === undefined ? undefined : isActive ? 'active' : 'inactive';
  }

  protected filterStatus(value: unknown): void {
    this.service.setFilters({ isActive: value === undefined ? undefined : value === 'active' });
  }

  protected toggle(chair: Chair, control: StatusSwitch): void {
    this.service.toggleStatus(chair).subscribe((result) => result || control.reset());
  }

  protected async remove(chair: Chair): Promise<void> {
    if (await this.feedback.confirmDelete(chair.name)) this.service.delete(chair.id).subscribe();
  }

  protected readonly isOff = (row: { isActive: boolean }) => !row.isActive;
}
