import { ChangeDetectionStrategy, Component, Injector, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { TableCell } from '@shared/components/data-table/cell.directive';
import { Column, DataTable } from '@shared/components/data-table/data-table';
import { FilterSelect } from '@shared/components/filter-select/filter-select';
import { ListToolbar } from '@shared/components/list-toolbar/list-toolbar';
import { PageHeader } from '@shared/components/page-header/page-header';
import { RowAction } from '@shared/components/row-action/row-action';
import { SelectOption } from '@shared/components/select-field/select-field';
import { SidePanel } from '@shared/components/side-panel/side-panel';
import { StatusBadge } from '@shared/components/status-badge/status-badge';
import { dateLabels } from '@shared/core/i18n/date-labels';
import { localizedName } from '@shared/core/i18n/localized-name';
import { translations } from '@shared/core/i18n/translations';
import { PlansService } from '../../../plans/service/plans.service';
import { DaysLeft } from '../../components/days-left/days-left';
import { RejectForm } from '../../components/reject-form/reject-form';
import { SalonListItem, SalonStatus } from '../../model/salon.model';
import { SalonActions } from '../../service/salon-actions.service';
import { SalonSearch } from '../../service/salon-search.service';
import { SalonsService } from '../../service/salons.service';
import { SALON_COUNTS, can, salonStatusKey, salonTone } from '../../utils/salon-status';

const STATUSES = [SalonStatus.Pending, SalonStatus.Trial, SalonStatus.Active, SalonStatus.Grace, SalonStatus.Suspended, SalonStatus.Rejected];

@Component({
  selector: 'app-salons-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, DataTable, TableCell, FilterSelect, ListToolbar, PageHeader, RowAction, SidePanel, StatusBadge, RejectForm, DaysLeft],
  templateUrl: './salons-list.html',
})
export class SalonsList {
  protected readonly service = inject(SalonsService);
  protected readonly actions = inject(SalonActions);
  private readonly router = inject(Router);
  private readonly quickSearch = inject(SalonSearch);
  private readonly injector = inject(Injector);
  private readonly t = translations();

  /** `?status=0` opens the list on that tab, as the home page's links do. */
  readonly status = input<string>();

  protected readonly name = localizedName();
  protected readonly when = dateLabels();
  protected readonly tone = salonTone;
  protected readonly statusKey = salonStatusKey;
  protected readonly can = can;

  protected readonly tabs = [
    { status: undefined, label: 'COMMON.ALL' },
    ...STATUSES.map((status) => ({ status, label: salonStatusKey(status) })),
  ];
  protected readonly columns = computed<Column[]>(() => [
    { key: 'salon', label: this.t('SALONS.SALON'), role: 'title', icon: 'pi pi-building' },
    { key: 'owner', label: this.t('SALONS.OWNER') },
    { key: 'plan', label: this.t('SALONS.PLAN') },
    { key: 'ends', label: this.t('SALONS.ENDS') },
    { key: 'status', label: this.t('COMMON.STATUS'), role: 'badge' },
    { key: 'actions', label: '', role: 'actions' },
  ]);
  private readonly allPlans = signal<{ id: number; nameAr: string; nameEn: string }[]>([]);
  protected readonly plans = computed<SelectOption[]>(() => this.allPlans().map((plan) => ({ value: plan.id, label: this.name(plan) })));
  /** The request being refused, while its panel is open. */
  protected readonly rejecting = signal<SalonListItem | null>(null);

  constructor() {
    inject(PlansService)
      .all()
      .subscribe({ next: ({ data }) => this.allPlans.set(data ?? []), error: () => {} });
  }

  ngOnInit(): void {
    const asked = Number(this.status() ?? NaN);
    this.service.setFilters({ status: STATUSES.includes(asked) ? asked : undefined, search: undefined, planId: undefined });
    // The header's search, on the way here or while the list is already open.
    effect(
      () => {
        const search = this.quickSearch.term();
        if (search === null) return;
        untracked(() => {
          this.service.setFilters({ status: undefined, search, planId: undefined });
          this.quickSearch.taken();
        });
      },
      { injector: this.injector },
    );
  }

  /** «الكل 6»: the total of every state, whatever the open tab shows. */
  protected count(status: SalonStatus | undefined): number {
    return status === undefined
      ? STATUSES.reduce((sum, item) => sum + this.service.extra(SALON_COUNTS[item]), 0)
      : this.service.extra(SALON_COUNTS[status]);
  }

  protected open(salon: SalonListItem): void {
    void this.router.navigate(['/salons', salon.id]);
  }

  protected clear(): void {
    this.service.setFilters({ search: undefined, planId: undefined });
  }
}
