import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { BRAND } from '@shared/brand/brand';
import { localizedName } from '@shared/core/i18n/localized-name';
import { LayoutState } from '@shared/layout/layout.state';
import { MainLayout } from '@shared/layout/main-layout/main-layout';
import { NavBadges } from '@shared/layout/shell';
import { PlatformBadges } from '../../modules/overview/service/platform-badges.service';
import { QuickSearch } from '../quick-search/quick-search';

/** The shared shell with what only the platform has: the salon search and its badges. */
@Component({
  selector: 'app-platform-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MainLayout, QuickSearch, TranslatePipe],
  providers: [{ provide: NavBadges, useExisting: PlatformBadges }],
  template: `
    <app-main-layout>
      <ng-container shellStart>
        <!-- A phone has no sidebar in view, so the header says whose dashboard this is. -->
        @if (layout.isMobile()) {
          <span class="title">
            <strong>{{ name(brand) }}</strong>
            <small>{{ 'SHELL.CAPTION' | translate }}</small>
          </span>
        } @else {
          <app-quick-search />
        }
      </ng-container>
    </app-main-layout>
  `,
  styleUrl: './platform-shell.scss',
})
export class PlatformShell {
  protected readonly layout = inject(LayoutState);
  private readonly localized = localizedName();
  protected readonly brand = { nameAr: BRAND.name.ar, nameEn: BRAND.name.en };
  protected readonly name = this.localized;
}
