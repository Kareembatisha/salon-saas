import { ChangeDetectionStrategy, Component, effect, inject, untracked } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { PopoverModule } from 'primeng/popover';
import { SessionStore } from '@shared/core/session/session.store';
import { NotificationList } from '../../modules/notifications/components/notification-list/notification-list';
import { NotificationsService } from '../../modules/notifications/service/notifications.service';
import { BranchStore } from '../../shared/branch/branch.store';

/** The header's bell and what it opens. */
@Component({
  selector: 'app-header-notifications',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NotificationList, TranslatePipe, PopoverModule],
  templateUrl: './header-notifications.html',
  styleUrl: './header-notifications.scss',
})
export class HeaderNotifications {
  protected readonly alerts = inject(NotificationsService);

  constructor() {
    const session = inject(SessionStore).session;
    const branches = inject(BranchStore);
    effect(() => {
      const branchId = branches.selected()?.id;
      const signedIn = !!session();
      untracked(() => signedIn && this.alerts.refresh(branchId));
    });
  }
}
