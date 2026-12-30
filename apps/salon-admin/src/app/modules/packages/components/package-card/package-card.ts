import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { RowAction } from '@shared/components/row-action/row-action';
import { StatusBadge } from '@shared/components/status-badge/status-badge';
import { StatusSwitch } from '@shared/components/status-switch/status-switch';
import { AuthGateway } from '@shared/core/auth/auth-gateway';
import { fromControl } from '@shared/utils/from-control';
import { HasPermission } from '../../../../shared/auth/has-permission.directive';
import { PERMISSIONS } from '../../../../shared/auth/permissions';
import { localizedName } from '@shared/core/i18n/localized-name';
import { NamedService, PackageListItem } from '../../model/package.model';

@Component({
  selector: 'app-package-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, RowAction, StatusBadge, StatusSwitch, HasPermission],
  templateUrl: './package-card.html',
})
export class PackageCard {
  readonly item = input.required<PackageListItem>();
  /** Its services that are stopped in the branch. */
  readonly stopped = input<NamedService[]>([]);
  readonly busy = input(false);
  readonly edited = output<void>();
  readonly toggled = output<StatusSwitch>();
  readonly deleted = output<void>();
  protected readonly can = PERMISSIONS.Package;
  protected readonly canEdit = inject(AuthGateway).hasAnyPermission([PERMISSIONS.Package.Edit]);
  protected readonly name = localizedName();

  protected contents(): string {
    return this.item().services.map((service) => this.name(service)).join(' • ');
  }

  protected stoppedNames(): string {
    return this.stopped()
      .map((service) => `«${this.name(service)}»`)
      .join('، ');
  }

  protected open(event: Event): void {
    if (this.canEdit && !fromControl(event)) this.edited.emit();
  }
}
