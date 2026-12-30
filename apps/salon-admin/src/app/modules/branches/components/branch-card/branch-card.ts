import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { StatusBadge } from '@shared/components/status-badge/status-badge';
import { HasPermission } from '../../../../shared/auth/has-permission.directive';
import { PERMISSIONS } from '../../../../shared/auth/permissions';
import { localizedName } from '@shared/core/i18n/localized-name';
import { BranchListItem } from '../../model/branch.model';
import { VisibilitySwitch } from '../visibility-switch/visibility-switch';

@Component({
  selector: 'app-branch-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TranslatePipe, StatusBadge, HasPermission, VisibilitySwitch],
  templateUrl: './branch-card.html',
  styleUrl: './branch-card.scss',
})
export class BranchCard {
  readonly branch = input.required<BranchListItem>();
  readonly busy = input(false);
  readonly toggled = output<void>();
  protected readonly can = PERMISSIONS.Branch;
  protected readonly name = localizedName();
}
