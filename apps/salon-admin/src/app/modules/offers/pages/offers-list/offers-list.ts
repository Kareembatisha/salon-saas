import { BranchStore } from '../../../../shared/branch/branch.store';
import { Skeleton } from '@shared/components/skeleton/skeleton';
import { LoadError } from '@shared/components/load-error/load-error';
import { translations } from '@shared/core/i18n/translations';
import { NoResults } from '@shared/components/no-results/no-results';
import { ChangeDetectionStrategy, Component, effect, inject, signal, untracked, computed } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { ListToolbar } from '@shared/components/list-toolbar/list-toolbar';
import { PageHeader } from '@shared/components/page-header/page-header';
import { SidePanel } from '@shared/components/side-panel/side-panel';
import { State } from '@shared/components/state/state';
import { FeedbackService } from '@shared/core/feedback/feedback.service';
import { HasPermission } from '../../../../shared/auth/has-permission.directive';
import { PERMISSIONS } from '../../../../shared/auth/permissions';
import { currentBranch } from '../../../../shared/branch/current-branch';
import { localizedName } from '@shared/core/i18n/localized-name';
import { OfferCard } from '../../components/offer-card/offer-card';
import { OfferForm } from '../../components/offer-form/offer-form';
import { OfferListItem, OfferStatus } from '../../model/offer.model';
import { OffersService } from '../../service/offers.service';

/** `count` is the number's name in the list's `additionalData`; `empty` is said when the tab has nothing. */
const TABS = [
  { key: 'COMMON.ALL', count: 'all', statuses: undefined, empty: undefined },
  { key: 'OFFERS.STATUS_0', count: 'active', statuses: [OfferStatus.Active], empty: { heading: 'OFFERS.EMPTY_ACTIVE', text: 'OFFERS.EMPTY_TAB_HINT' } },
  { key: 'OFFERS.STATUS_1', count: 'scheduled', statuses: [OfferStatus.Scheduled], empty: { heading: 'OFFERS.EMPTY_SCHEDULED', text: 'OFFERS.EMPTY_SCHEDULED_HINT' } },
  {
    key: 'OFFERS.TAB_ENDED',
    count: 'endedOrFull',
    statuses: [OfferStatus.Ended, OfferStatus.LimitReached, OfferStatus.Stopped],
    empty: { heading: 'OFFERS.EMPTY_ENDED', text: 'OFFERS.EMPTY_TAB_HINT' },
  },
];

@Component({
  selector: 'app-offers-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NoResults, TranslatePipe, ButtonModule, PaginatorModule, ListToolbar, PageHeader, SidePanel, State, HasPermission, OfferCard, OfferForm, LoadError, Skeleton],
  templateUrl: './offers-list.html',
})
export class OffersList {
  private readonly t = translations();
  protected readonly service = inject(OffersService);
  private readonly feedback = inject(FeedbackService);
  private readonly branches = inject(BranchStore);
  private readonly name = localizedName();
  protected readonly can = PERMISSIONS.Offer;
  protected readonly branch = currentBranch();
  protected readonly tabs = TABS;

  protected emptyTab() {
    return TABS.find((tab) => tab.statuses === this.service.query().statuses)?.empty;
  }
  protected readonly editing = signal<OfferListItem | null | undefined>(undefined);

  constructor() {
    effect(() => {
      const branchId = this.branch.id() || undefined;
      untracked(() => this.service.setFilters({ branchId }));
    });
  }

  protected readonly copying = signal<OfferListItem | null>(null);
  protected readonly severalBranches = computed(() => this.branches.branches().length > 1);

  protected startCopy(offer: OfferListItem): void {
    this.copying.set(offer);
    this.editing.set(null);
  }

  protected closePanel(): void {
    this.editing.set(undefined);
    this.copying.set(null);
  }

  protected turn({ page = 0 }: PaginatorState): void {
    this.service.setPage(page + 1);
  }

  protected async toggle(offer: OfferListItem): Promise<void> {
    if (!offer.stoppedAt && !(await this.feedback.confirm(this.t('OFFERS.STOP_TITLE'), this.t('OFFERS.STOP_BODY', { name: this.name(offer) }), 'COMMON.STOP'))) return;
    this.service.toggleStatus(offer).subscribe();
  }

  protected async remove(offer: OfferListItem): Promise<void> {
    if (await this.feedback.confirmDelete(this.name(offer))) this.service.delete(offer.id).subscribe();
  }
}
