import { AuthGateway } from '@shared/core/auth/auth-gateway';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { TableCell } from '@shared/components/data-table/cell.directive';
import { Column, DataTable } from '@shared/components/data-table/data-table';
import { ListToolbar } from '@shared/components/list-toolbar/list-toolbar';
import { PageHeader } from '@shared/components/page-header/page-header';
import { SidePanel } from '@shared/components/side-panel/side-panel';
import { FeedbackService } from '@shared/core/feedback/feedback.service';
import { HasPermission } from '../../../../shared/auth/has-permission.directive';
import { PERMISSIONS } from '../../../../shared/auth/permissions';
import { translations } from '@shared/core/i18n/translations';
import { RoleNameForm } from '../../components/role-name-form/role-name-form';
import { RoleListItem } from '../../model/role.model';
import { RolesService } from '../../service/roles.service';
import { RowAction } from '@shared/components/row-action/row-action';

@Component({
  selector: 'app-roles-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RowAction, TranslatePipe, ButtonModule, DataTable, TableCell, ListToolbar, PageHeader, SidePanel, HasPermission, RoleNameForm],
  templateUrl: './roles-list.html',
})
export class RolesList {
  protected readonly canRemove = inject(AuthGateway).hasAnyPermission([PERMISSIONS.Role.Delete]);
  protected readonly service = inject(RolesService);
  private readonly feedback = inject(FeedbackService);
  private readonly router = inject(Router);
  private readonly t = translations();

  protected readonly can = PERMISSIONS.Role;
  protected readonly editing = signal<RoleListItem | null | undefined>(undefined);
  protected readonly columns = computed<Column[]>(() => [
    { key: 'name', label: this.t('ROLES.ROLE'), role: 'title', icon: 'pi pi-shield' },
    { key: 'countUsers', label: this.t('ROLES.USERS') },
    { key: 'permissions', label: this.t('ROLES.PERMISSIONS') },
    { key: 'actions', label: '', role: 'actions' },
  ]);

  constructor() {
    this.service.load();
  }

  protected open(id: number): void {
    void this.router.navigate(['/roles', id]);
  }

  protected async remove(role: RoleListItem): Promise<void> {
    if (await this.feedback.confirmDelete(role.name)) this.service.delete(role.id).subscribe();
  }

  protected async removeMany(ids: number[]): Promise<void> {
    const what = this.t('COMMON.SELECTED_ITEMS', { count: ids.length });
    if (await this.feedback.confirmDelete(what)) this.service.deleteMany(ids).subscribe();
  }

  protected readonly canSelect = (row: RoleListItem) => !row.countUsers;
}
