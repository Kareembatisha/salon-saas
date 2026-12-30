import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthGateway } from '@shared/core/auth/auth-gateway';
import { StatusBadge } from '@shared/components/status-badge/status-badge';
import { HasPermission } from '../../../../shared/auth/has-permission.directive';
import { PERMISSIONS, Permission } from '../../../../shared/auth/permissions';
import { dateLabels } from '@shared/core/i18n/date-labels';
import { OverviewData } from '../../model/overview.model';

/** How today is going: revenue, sessions, the week's figures and capacity. */
@Component({
  selector: 'app-today-summary',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TranslatePipe, StatusBadge, HasPermission],
  templateUrl: './today-summary.html',
  styleUrl: './today-summary.scss',
})
export class TodaySummary {
  private readonly auth = inject(AuthGateway);

  readonly data = input.required<OverviewData>();
  readonly moneyHidden = input(false);
  readonly moneyToggle = output<void>();

  protected readonly can = PERMISSIONS;
  protected readonly when = dateLabels();

  protected readonly segments = computed(() => {
    const summary = this.data().summary;
    return [
      { key: 'done', label: 'OVERVIEW.DONE', count: summary.doneCount },
      { key: 'session', label: 'OVERVIEW.IN_SESSION', count: summary.inSessionCount },
      { key: 'left', label: 'OVERVIEW.LEFT', count: summary.leftCount },
      { key: 'missed', label: 'OVERVIEW.MISSED', count: summary.missedCount },
    ];
  });
  protected readonly capacity = computed(() => {
    const { chairs, barbers } = this.data();
    // Without the page's permission the name stays, only the link goes.
    const canOpen = (permission: Permission) => this.auth.hasAnyPermission([permission]);
    return [
      { label: 'OVERVIEW.CHAIRS', link: '/chairs', canOpen: canOpen(PERMISSIONS.Chair.View), part: chairs.busy, total: chairs.total, key: 'chairs' },
      { label: 'OVERVIEW.BARBERS', link: '/barbers', canOpen: canOpen(PERMISSIONS.Barber.View), part: barbers.presentCount, total: barbers.totalCount, key: 'barbers' },
    ];
  });

  protected amount(value: number): string {
    return this.moneyHidden() ? '•••' : value.toLocaleString('en-US');
  }

  protected share(part: number, total: number): number {
    return total > 0 ? Math.min(100, (part / total) * 100) : 0;
  }

  protected signed(value: number): string {
    return value > 0 ? `+${value}` : `${value}`;
  }
}
