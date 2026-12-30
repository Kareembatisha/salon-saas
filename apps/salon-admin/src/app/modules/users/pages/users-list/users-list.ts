import { AuthGateway } from '@shared/core/auth/auth-gateway';
import { ChangeDetectionStrategy, Component, computed, inject, viewChild, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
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
import { statusOptions } from '../../../../shared/i18n/status-options';
import { translations } from '@shared/core/i18n/translations';
import { AuthService } from '@shared/modules/auth/service/auth.service';
import { RolesService } from '../../../roles/service/roles.service';
import { UserForm } from '../../components/user-form/user-form';
import { UserListItem } from '../../model/user.model';
import { UsersService } from '../../service/users.service';
import { RowAction } from '@shared/components/row-action/row-action';

@Component({
  selector: 'app-users-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RowAction, TranslatePipe, ButtonModule, DataTable, TableCell, FilterSelect, ListToolbar, PageHeader, SidePanel, StatusBadge, HasPermission, UserForm],
  templateUrl: './users-list.html',
})
export class UsersList {
  protected readonly canEdit = inject(AuthGateway).hasAnyPermission([PERMISSIONS.User.Edit]);
  protected readonly canRemove = inject(AuthGateway).hasAnyPermission([PERMISSIONS.User.Delete]);
  protected readonly service = inject(UsersService);
  private readonly feedback = inject(FeedbackService);
  private readonly t = translations();

  protected readonly can = PERMISSIONS.User;
  protected readonly selfId = computed(() => this.user()?.id);
  private readonly user = inject(AuthService).user;
  protected readonly statuses = statusOptions();
  protected readonly roles = toSignal(inject(RolesService).options(), { initialValue: [] });
  /** `undefined` closed, `null` a new user. */
  protected readonly editing = signal<number | null | undefined>(undefined);
  protected readonly columns = computed<Column[]>(() => [
    { key: 'user', label: this.t('USERS.USER'), role: 'title', icon: 'pi pi-user' },
    { key: 'role', label: this.t('USERS.ROLE') },
    { key: 'status', label: this.t('COMMON.STATUS'), role: 'badge' },
    { key: 'actions', label: '', role: 'actions' },
  ]);
  protected readonly activeFilters = computed(() => {
    const { roleId, status } = this.service.query();
    return Number(roleId !== undefined) + Number(status !== undefined);
  });

  constructor() {
    this.service.load();
  }

  protected statusValue(): string | undefined {
    const { status } = this.service.query();
    return status === undefined ? undefined : status ? 'active' : 'inactive';
  }

  protected filterStatus(value: unknown): void {
    this.service.setFilters({ status: value === undefined ? undefined : value === 'active' });
  }

  protected filterRole(value: unknown): void {
    this.service.setFilters({ roleId: value === undefined ? undefined : Number(value) });
  }

  private readonly userForm = viewChild(UserForm);
  /** The drawer has been asked to close and may still be asked to stay. */
  protected readonly closing = signal(false);

  protected async close(): Promise<void> {
    if (this.closing()) return;
    this.closing.set(true);
    if (await this.feedback.confirmLeave(!!this.userForm()?.unsaved())) this.editing.set(undefined);
    this.closing.set(false);
  }

  protected async toggle(user: UserListItem): Promise<void> {
    if (user.status && !(await this.feedback.confirm(this.t('USERS.DEACTIVATE_TITLE'), this.t('USERS.DEACTIVATE_BODY', { name: user.fullName }), 'COMMON.DEACTIVATE'))) return;
    this.service.toggleStatus(user).subscribe();
  }

  protected async remove(user: UserListItem): Promise<void> {
    const body = this.t('USERS.DELETE_BODY', { name: user.fullName });
    if (await this.feedback.confirmDelete(user.fullName, '', body)) this.service.delete(user.id).subscribe();
  }

  protected async removeMany(ids: number[]): Promise<void> {
    const what = this.t('COMMON.SELECTED_ITEMS', { count: ids.length });
    if (await this.feedback.confirmDelete(what)) this.service.deleteMany(ids).subscribe();
  }

  protected readonly isOff = (row: UserListItem) => !row.status;
  protected readonly canSelect = (row: UserListItem) => row.id !== this.user()?.id;
}
