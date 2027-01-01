import { ChangeDetectionStrategy, Component, OnInit, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { TableCell } from '@shared/components/data-table/cell.directive';
import { Column, DataTable } from '@shared/components/data-table/data-table';
import { ListToolbar } from '@shared/components/list-toolbar/list-toolbar';
import { PageHeader } from '@shared/components/page-header/page-header';
import { State } from '@shared/components/state/state';
import { FeedbackService } from '@shared/core/feedback/feedback.service';
import { translations } from '@shared/core/i18n/translations';
import { SessionStore } from '@shared/core/session/session.store';
import { dayText } from '../../../../utils/day-text';
import { JoinRequest, RequestStatus } from '../../model/request.model';
import { RequestsService } from '../../service/requests.service';
import { REQUEST_COUNTS, REQUEST_STATUSES, REQUEST_TONES } from '../../utils/request-status';

@Component({
  selector: 'app-requests-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, ButtonModule, DataTable, TableCell, ListToolbar, PageHeader, State],
  templateUrl: './requests-list.html',
  styleUrl: './requests-list.scss',
})
export class RequestsList implements OnInit {
  protected readonly service = inject(RequestsService);
  private readonly feedback = inject(FeedbackService);
  private readonly session = inject(SessionStore);
  private readonly router = inject(Router);
  private readonly t = translations();

  protected readonly day = dayText();
  protected readonly statuses = REQUEST_STATUSES;
  protected readonly tones = REQUEST_TONES;
  protected readonly Status = RequestStatus;
  protected readonly tabs = [
    { status: undefined, label: 'COMMON.ALL' },
    ...REQUEST_STATUSES.map((status) => ({ status, label: `REQUESTS.STATUS_${status}` })),
  ];

  protected readonly can = computed(() => {
    this.session.session();
    return {
      edit: this.session.can('SalonRequest.Edit'),
      delete: this.session.can('SalonRequest.Delete'),
      add: this.session.can('Salon.Create'),
    };
  });

  protected readonly columns = computed<Column[]>(() => [
    { key: 'salonName', label: this.t('REQUESTS.SALON'), role: 'title' },
    { key: 'contact', label: this.t('REQUESTS.CONTACT') },
    { key: 'area', label: this.t('REQUESTS.AREA') },
    { key: 'arrived', label: this.t('REQUESTS.ARRIVED') },
    { key: 'status', label: this.t('COMMON.STATUS'), role: 'badge' },
    { key: 'actions', label: '', role: 'actions' },
  ]);

  /** Nothing has ever arrived, as opposed to a tab or a search with no match. */
  protected readonly none = computed(() => {
    const { search, status } = this.service.query();
    return !this.service.loading() && !this.service.hasError() && !!this.service.meta() && !this.service.rows().length && !search && status === undefined;
  });

  ngOnInit(): void {
    this.service.setFilters({ status: undefined, search: undefined });
  }

  protected count(status: RequestStatus | undefined): number {
    return status === undefined
      ? REQUEST_STATUSES.reduce((sum, item) => sum + this.service.extra(REQUEST_COUNTS[item]), 0)
      : this.service.extra(REQUEST_COUNTS[status]);
  }

  protected setStatus(request: JoinRequest, select: HTMLSelectElement): void {
    this.service.setStatus(request.id, Number(select.value) as RequestStatus).subscribe((saved) => {
      // The list did not change, so the box has to be put back.
      if (!saved) select.value = String(request.status);
    });
  }

  protected addAsSalon(request: JoinRequest): void {
    void this.router.navigate(['/salons/new'], { state: { request } });
  }

  protected add(): void {
    void this.router.navigateByUrl('/salons/new');
  }

  protected async remove(ids: number[]): Promise<void> {
    const names = this.service.rows().filter((row) => ids.includes(row.id)).map((row) => row.salonName);
    const one = names.length === 1;
    const confirmed = await this.feedback.confirm(
      one
        ? this.t('REQUESTS.DELETE_TITLE_ONE', { name: names[0] })
        : this.t(names.length === 2 ? 'REQUESTS.DELETE_TITLE_TWO' : 'REQUESTS.DELETE_TITLE_MANY', { count: names.length }),
      this.t(one ? 'REQUESTS.DELETE_BODY_ONE' : 'REQUESTS.DELETE_BODY_MANY', {
        names: names.map((name) => this.t('REQUESTS.DELETE_NAME', { name })).join(this.t('COMMON.LIST_AND')),
      }),
      one ? 'REQUESTS.DELETE_OK_ONE' : 'REQUESTS.DELETE_OK_MANY',
      'COMMON.BACK',
      true,
    );
    if (confirmed) this.service.remove(ids).subscribe();
  }
}
