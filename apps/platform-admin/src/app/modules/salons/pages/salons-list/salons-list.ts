import { ChangeDetectionStrategy, Component, Injector, OnInit, computed, effect, inject, untracked } from '@angular/core';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { TableCell } from '@shared/components/data-table/cell.directive';
import { Column, DataTable } from '@shared/components/data-table/data-table';
import { ListToolbar } from '@shared/components/list-toolbar/list-toolbar';
import { PageHeader } from '@shared/components/page-header/page-header';
import { State } from '@shared/components/state/state';
import { StatusBadge } from '@shared/components/status-badge/status-badge';
import { dateLabels } from '@shared/core/i18n/date-labels';
import { localizedName } from '@shared/core/i18n/localized-name';
import { translations } from '@shared/core/i18n/translations';
import { SessionStore } from '@shared/core/session/session.store';
import { asUtc } from '@shared/utils/date';
import { dayText } from '../../../../utils/day-text';
import { SalonListItem, SalonStatus } from '../../model/salon.model';
import { SalonActions } from '../../service/salon-actions.service';
import { SalonSearch } from '../../service/salon-search.service';
import { SalonsService } from '../../service/salons.service';
import { SALON_TONES } from '../../utils/salon';

@Component({
  selector: 'app-salons-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, ButtonModule, DataTable, TableCell, ListToolbar, PageHeader, State, StatusBadge],
  templateUrl: './salons-list.html',
  styleUrl: './salons-list.scss',
})
export class SalonsList implements OnInit {
  protected readonly service = inject(SalonsService);
  protected readonly actions = inject(SalonActions);
  private readonly quickSearch = inject(SalonSearch);
  private readonly session = inject(SessionStore);
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly t = translations();
  private readonly when = dateLabels();

  protected readonly name = localizedName();
  protected readonly tones = SALON_TONES;
  protected readonly Status = SalonStatus;
  protected readonly lastBooking = dayText();
  protected readonly added = (value: string) => this.when.date(asUtc(value));
  protected readonly tabs = [
    { status: undefined, label: 'COMMON.ALL' },
    { status: SalonStatus.Active, label: 'SALONS.STATUS_1' },
    { status: SalonStatus.Suspended, label: 'SALONS.STATUS_2' },
  ];

  protected readonly can = computed(() => {
    this.session.session();
    return { add: this.session.can('Salon.Create'), edit: this.session.can('Salon.Edit') };
  });

  protected readonly columns = computed<Column[]>(() => [
    { key: 'salon', label: this.t('SALONS.SALON'), role: 'title' },
    { key: 'status', label: this.t('COMMON.STATUS'), role: 'badge' },
    { key: 'bookingsLast7Days', label: this.t('SALONS.BOOKINGS_7') },
    { key: 'lastBooking', label: this.t('SALONS.LAST_BOOKING') },
    { key: 'added', label: this.t('SALONS.ADDED') },
    { key: 'actions', label: '', role: 'actions' },
  ]);

  /** No salon at all, as opposed to a tab or a search with no match. */
  protected readonly none = computed(() => {
    const { search, status } = this.service.query();
    return !this.service.loading() && !this.service.hasError() && !!this.service.meta() && !this.service.rows().length && !search && status === undefined;
  });

  ngOnInit(): void {
    this.service.setFilters({ status: undefined, search: undefined });
    // The header's search, on the way here or while the list is already open.
    effect(
      () => {
        const search = this.quickSearch.term();
        if (search === null) return;
        untracked(() => {
          this.service.setFilters({ status: undefined, search });
          this.quickSearch.taken();
        });
      },
      { injector: this.injector },
    );
  }

  protected count(status: SalonStatus | undefined): number {
    const active = this.service.extra('activeCount');
    const suspended = this.service.extra('suspendedCount');
    return status === undefined ? active + suspended : status === SalonStatus.Active ? active : suspended;
  }

  protected add(): void {
    void this.router.navigateByUrl('/salons/new');
  }

  protected open(salon: SalonListItem): void {
    void this.router.navigate(['/salons', salon.id]);
  }
}
