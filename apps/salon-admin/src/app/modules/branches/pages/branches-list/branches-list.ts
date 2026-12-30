import { NoResults } from '@shared/components/no-results/no-results';
import { Skeleton } from '@shared/components/skeleton/skeleton';
import { LoadError } from '@shared/components/load-error/load-error';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { ListToolbar } from '@shared/components/list-toolbar/list-toolbar';
import { PageHeader } from '@shared/components/page-header/page-header';
import { State } from '@shared/components/state/state';
import { HasPermission } from '../../../../shared/auth/has-permission.directive';
import { PERMISSIONS } from '../../../../shared/auth/permissions';
import { BranchCard } from '../../components/branch-card/branch-card';
import { BranchListItem } from '../../model/branch.model';
import { BranchesService } from '../../service/branches.service';

@Component({
  selector: 'app-branches-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NoResults, RouterLink, TranslatePipe, ButtonModule, PaginatorModule, ListToolbar, PageHeader, State, HasPermission, BranchCard, LoadError, Skeleton],
  templateUrl: './branches-list.html',
  styleUrl: './branches-list.scss',
})
export class BranchesList {
  protected readonly service = inject(BranchesService);
  protected readonly can = PERMISSIONS.Branch;
  protected readonly tabs = [
    { key: 'COMMON.ALL', value: undefined },
    { key: 'BRANCHES.VISIBLE', value: true },
    { key: 'BRANCHES.HIDDEN', value: false },
  ];

  constructor() {
    this.service.load();
  }

  protected turn({ page = 0 }: PaginatorState): void {
    this.service.setPage(page + 1);
  }

  protected toggle(branch: BranchListItem): void {
    // A refused change reads the list again, so the switch goes back.
    this.service.toggleStatus(branch).subscribe((result) => result || this.service.load());
  }
}
