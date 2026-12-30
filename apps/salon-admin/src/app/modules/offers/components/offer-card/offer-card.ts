import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { RowAction } from '@shared/components/row-action/row-action';
import { StatusBadge } from '@shared/components/status-badge/status-badge';
import { AuthGateway } from '@shared/core/auth/auth-gateway';
import { fromControl } from '@shared/utils/from-control';
import { HasPermission } from '../../../../shared/auth/has-permission.directive';
import { PERMISSIONS } from '../../../../shared/auth/permissions';
import { dateLabels } from '@shared/core/i18n/date-labels';
import { localizedName } from '@shared/core/i18n/localized-name';
import { translations } from '@shared/core/i18n/translations';
import { OfferListItem, OfferStatus } from '../../model/offer.model';

const TONES = ['success', 'warning', 'neutral', 'neutral', 'danger'] as const;

@Component({
  selector: 'app-offer-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, RowAction, StatusBadge, HasPermission],
  templateUrl: './offer-card.html',
})
export class OfferCard {
  private readonly t = translations();
  private readonly dates = dateLabels();

  readonly offer = input.required<OfferListItem>();
  /** There is another branch to copy it to. */
  readonly copyable = input(false);
  readonly busy = input(false);
  readonly copied = output<void>();
  readonly edited = output<void>();
  readonly toggled = output<void>();
  readonly deleted = output<void>();
  protected readonly can = PERMISSIONS.Offer;
  protected readonly canEdit = inject(AuthGateway).hasAnyPermission([PERMISSIONS.Offer.Edit]);
  protected readonly name = localizedName();
  protected readonly tones = TONES;
  protected readonly Status = OfferStatus;

  protected contents(): string {
    return this.offer().services.map((service) => this.name(service)).join(' • ');
  }

  protected period(): string {
    const { startDate, endDate } = this.offer();
    return endDate ? this.dates.range(startDate, endDate) : `${this.dates.full(startDate)} – ${this.t('COMMON.NO_END')}`;
  }

  protected open(event: Event): void {
    if (this.canEdit && !fromControl(event)) this.edited.emit();
  }
}
