import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MainLayout } from '@shared/layout/main-layout/main-layout';
import { NavBadges } from '@shared/layout/shell';
import { BadgeCountersService } from '../../modules/overview/service/badge-counters.service';
import { BranchSwitcher } from '../branch-switcher/branch-switcher';
import { HeaderNotifications } from '../header-notifications/header-notifications';

/** The shared shell with what only a salon has: its branch, its alerts and its badges. */
@Component({
  selector: 'app-salon-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MainLayout, BranchSwitcher, HeaderNotifications],
  providers: [{ provide: NavBadges, useExisting: BadgeCountersService }],
  template: `
    <app-main-layout>
      <app-branch-switcher shellStart />
      <app-header-notifications shellActions />
    </app-main-layout>
  `,
  styles: ':host { display: contents; }',
})
export class SalonShell {}
