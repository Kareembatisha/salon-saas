import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-barbers-tabs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, TranslatePipe],
  template: `<nav class="sp-tabs">
    <a routerLink="/barbers" routerLinkActive #list="routerLinkActive" [routerLinkActiveOptions]="{ exact: true }" [attr.aria-current]="list.isActive ? 'page' : null">{{ 'NAV.BARBERS' | translate }}</a>
    <a routerLink="/barbers/attendance" routerLinkActive #attendance="routerLinkActive" [attr.aria-current]="attendance.isActive ? 'page' : null">{{ 'NAV.ATTENDANCE' | translate }}</a>
  </nav>`,
})
export class BarbersTabs {}
