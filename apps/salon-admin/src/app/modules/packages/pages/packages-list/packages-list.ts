import { ChangeDetectionStrategy, Component, effect, inject, signal, untracked } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { FilterSelect } from '@shared/components/filter-select/filter-select';
import { ListToolbar } from '@shared/components/list-toolbar/list-toolbar';
import { LoadError } from '@shared/components/load-error/load-error';
import { NoResults } from '@shared/components/no-results/no-results';
import { PageHeader } from '@shared/components/page-header/page-header';
import { SidePanel } from '@shared/components/side-panel/side-panel';
import { Skeleton } from '@shared/components/skeleton/skeleton';
import { StatCard } from '@shared/components/stat-card/stat-card';
import { State } from '@shared/components/state/state';
import { StatusSwitch } from '@shared/components/status-switch/status-switch';
import { AuthGateway } from '@shared/core/auth/auth-gateway';
import { FeedbackService } from '@shared/core/feedback/feedback.service';
import { HasPermission } from '../../../../shared/auth/has-permission.directive';
import { PERMISSIONS } from '../../../../shared/auth/permissions';
import { currentBranch } from '../../../../shared/branch/current-branch';
import { localizedName } from '@shared/core/i18n/localized-name';
import { statusOptions } from '../../../../shared/i18n/status-options';
import { ServicesService } from '../../../services/service/services.service';
import { PackageCard } from '../../components/package-card/package-card';
import { PackageForm } from '../../components/package-form/package-form';
import { NamedService, PackageListItem } from '../../model/package.model';
import { PackagesService } from '../../service/packages.service';

@Component({
  selector: 'app-packages-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NoResults, TranslatePipe, ButtonModule, PaginatorModule, FilterSelect, ListToolbar, PageHeader, SidePanel, StatCard, State,
    HasPermission, PackageCard, PackageForm, LoadError, Skeleton,
  ],
  templateUrl: './packages-list.html',
})
export class PackagesList {
  protected readonly service = inject(PackagesService);
  private readonly services = inject(ServicesService);
  private readonly feedback = inject(FeedbackService);
  private readonly name = localizedName();
  protected readonly can = PERMISSIONS.Package;
  protected readonly branch = currentBranch();
  protected readonly statuses = statusOptions();
  /** `undefined` closed, `null` a new package. */
  protected readonly editing = signal<PackageListItem | null | undefined>(undefined);
  /** The ids of the branch's stopped services, for the warning on a card. */
  private readonly stoppedIds = signal<number[]>([]);

  constructor() {
    const canSeeServices = inject(AuthGateway).hasAnyPermission([PERMISSIONS.Service.View]);
    effect(() => {
      const branchId = this.branch.id() || undefined;
      untracked(() => {
        this.service.setFilters({ branchId });
        this.stoppedIds.set([]);
        if (branchId && canSeeServices) {
          this.services.pricedIn(branchId).subscribe((rows) => this.stoppedIds.set(rows.filter((row) => !row.pricing.isActive).map((row) => row.id)));
        }
      });
    });
  }

  protected stoppedIn(item: PackageListItem): NamedService[] {
    return item.services.filter(({ serviceId }) => this.stoppedIds().includes(serviceId));
  }

  protected statusValue(): string | undefined {
    const { isActive } = this.service.query();
    return isActive === undefined ? undefined : isActive ? 'active' : 'inactive';
  }

  protected filterStatus(value: unknown): void {
    this.service.setFilters({ isActive: value === undefined ? undefined : value === 'active' });
  }

  protected turn({ page = 0 }: PaginatorState): void {
    this.service.setPage(page + 1);
  }

  protected toggle(item: PackageListItem, control: StatusSwitch): void {
    this.service.toggleStatus(item).subscribe((result) => result || control.reset());
  }

  protected async remove(item: PackageListItem): Promise<void> {
    if (await this.feedback.confirmDelete(this.name(item))) this.service.delete(item.id).subscribe();
  }
}
