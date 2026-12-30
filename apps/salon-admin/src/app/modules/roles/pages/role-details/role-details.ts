import { FeedbackService } from '@shared/core/feedback/feedback.service';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { PageHeader } from '@shared/components/page-header/page-header';
import { SidePanel } from '@shared/components/side-panel/side-panel';
import { PERMISSIONS } from '../../../../shared/auth/permissions';
import { AuthService } from '@shared/modules/auth/service/auth.service';
import { RoleNameForm } from '../../components/role-name-form/role-name-form';
import { PermissionModule, RoleDetails as Role } from '../../model/role.model';
import { RolesService } from '../../service/roles.service';
import { allEnabled, enabledCount, enabledValues, sameSelection, setModule, setPermission } from '../../utils/permission-matrix';

@Component({
  selector: 'app-role-details',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, ButtonModule, PageHeader, SidePanel, RoleNameForm],
  templateUrl: './role-details.html',
})
export class RoleDetails {
  private readonly feedback = inject(FeedbackService);
  private readonly service = inject(RolesService);
  private readonly auth = inject(AuthService);

  readonly id = input.required<string>();

  protected readonly role = signal<Role | null>(null);
  protected readonly matrix = signal<PermissionModule[]>([]);
  protected readonly renaming = signal(false);
  protected readonly busy = this.service.busy;
  protected readonly allEnabled = allEnabled;
  protected readonly enabledCount = enabledCount;

  /** Nobody edits the permissions of their own role. */
  protected readonly isOwnRole = computed(() => this.role()?.name === this.auth.role());
  protected readonly canEdit = computed(() => !this.isOwnRole() && this.auth.hasAnyPermission([PERMISSIONS.Role.Edit]));
  protected readonly dirty = computed(() => !sameSelection(this.matrix(), this.role()?.modules ?? []));
  protected readonly enabled = computed(() => enabledValues(this.matrix()).length);
  protected readonly total = computed(() => this.matrix().reduce((sum, m) => sum + m.permissions.length, 0));

  constructor() {
    effect(() => {
      this.id();
      untracked(() => this.load());
    });
  }

  protected toggle(value: string, checked: boolean): void {
    this.matrix.update((m) => setPermission(m, value, checked));
  }

  protected toggleModule(module: PermissionModule): void {
    this.matrix.update((m) => setModule(m, module.module, !allEnabled(module)));
  }

  protected discard(): void {
    this.matrix.set(this.role()?.modules ?? []);
  }

  protected save(): void {
    this.service.savePermissions(Number(this.id()), enabledValues(this.matrix())).subscribe((result) => result && this.load());
  }

  protected renamed(): void {
    this.renaming.set(false);
    this.load();
  }

  private load(): void {
    this.service.byId(Number(this.id())).subscribe(({ data }) => {
      this.role.set(data);
      this.matrix.set(data?.modules ?? []);
    });
  }

  canLeave(): boolean | Promise<boolean> {
    return this.feedback.confirmLeave(this.dirty());
  }
}
