import { ChangeDetectionStrategy, Component, computed, effect, inject, input, linkedSignal, signal, untracked } from '@angular/core';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { TableCell } from '@shared/components/data-table/cell.directive';
import { Column, DataTable } from '@shared/components/data-table/data-table';
import { FilterDate } from '@shared/components/filter-date/filter-date';
import { FilterSelect } from '@shared/components/filter-select/filter-select';
import { ListToolbar } from '@shared/components/list-toolbar/list-toolbar';
import { cairoToday, toIsoDay, fromIsoDay } from '@shared/utils/date';
import { PageHeader } from '@shared/components/page-header/page-header';
import { StatusBadge } from '@shared/components/status-badge/status-badge';
import { HasPermission } from '../../../../shared/auth/has-permission.directive';
import { PERMISSIONS } from '../../../../shared/auth/permissions';
import { BranchStore } from '../../../../shared/branch/branch.store';
import { dateLabels } from '@shared/core/i18n/date-labels';
import { translations } from '@shared/core/i18n/translations';
import { BARBER_REPOSITORY } from '../../../barbers/repository/barber.repository';
import { BookingListItem, BookingSource, BookingStatus, BookingTab, PaymentMethod } from '../../model/booking.model';
import { BookingsService } from '../../service/bookings.service';
import { statusKey, statusTone } from '../../utils/booking-status';
import { bookingDay } from '../../utils/booking-time';

@Component({
  selector: 'app-bookings-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FilterDate, TranslatePipe, DataTable, TableCell, FilterSelect, ListToolbar, PageHeader, StatusBadge, ButtonModule, HasPermission],
  templateUrl: './bookings-list.html',
  styleUrl: './bookings-list.scss',
})
export class BookingsList {
  protected readonly service = inject(BookingsService);
  private readonly router = inject(Router);
  private readonly barberRepository = inject(BARBER_REPOSITORY);
  protected readonly barbers = signal<{ value: number; label: string }[]>([]);
  protected readonly from = computed(() => fromIsoDay(this.service.query().dateFrom ?? '') ?? null);
  protected readonly to = computed(() => fromIsoDay(this.service.query().dateTo ?? '') ?? null);
  private readonly branches = inject(BranchStore);
  private readonly t = translations();

  /** From a customer's page: all of that customer's bookings. */
  readonly customerId = input<string>();
  readonly couponId = input<string>();
  /** The coupon's code, to name it above its bookings. */
  readonly code = input<string>();

  protected readonly when = dateLabels();
  protected readonly tone = statusTone;
  protected readonly label = statusKey;
  protected readonly tabs = [BookingTab.Today, BookingTab.Upcoming, BookingTab.Past, BookingTab.All];
  protected readonly Tab = BookingTab;
  /** Kept with the query, so coming back to the list keeps the tab. */
  protected readonly tab = computed(() => this.service.query().tab ?? BookingTab.Today);
  protected readonly todayCount = computed(() => (this.service.meta() ? this.service.extra('todayCount') : null));
  protected readonly statuses = computed(() =>
    Object.values(BookingStatus)
      .filter((value): value is BookingStatus => typeof value === 'number')
      .map((value) => ({ value, label: this.t(`BOOKINGS.STATUS_${value}`) })),
  );
  protected readonly can = PERMISSIONS.Booking;
  protected readonly Source = BookingSource;
  protected readonly Method = PaymentMethod;
  protected readonly sources = computed(() =>
    [BookingSource.App, BookingSource.Salon, BookingSource.Phone].map((value) => ({ value, label: this.t(`BOOKINGS.SOURCE_${value}`) })),
  );
  /** Finished visits still waiting for their money to be recorded. */
  protected readonly unpaid = signal(0);
  protected readonly unpaidOnly = computed(() => !!this.service.query().completedUnpaid);
  protected readonly methods = computed(() =>
    [PaymentMethod.Card, PaymentMethod.Wallet, PaymentMethod.Points, PaymentMethod.Salon].map((value) => ({ value, label: this.t(`BOOKINGS.METHOD_${value}`) })),
  );
  protected readonly columns = computed<Column[]>(() => [
    { key: 'startAt', label: this.t('BOOKINGS.HOUR'), role: 'title' },
    { key: 'customer', label: this.t('BOOKINGS.CUSTOMER'), role: 'plain' },
    { key: 'barber', label: this.t('BARBERS.BARBER'), role: 'meta' },
    { key: 'amount', label: this.t('BOOKINGS.PAYMENT'), role: 'meta' },
    { key: 'status', label: this.t('COMMON.STATUS'), role: 'badge' },
  ]);
  protected readonly day = computed(() => {
    const today = cairoToday();
    // Read here, so the headings follow the language.
    const todayLabel = this.t('BOOKINGS.TAB_1');
    return (row: BookingListItem) => (bookingDay(row.startAt) === today ? `${todayLabel} · ` : '') + this.when.long(row.startAt);
  });
  protected readonly emptyKey = computed(() => (this.tab() === BookingTab.All ? 'BOOKINGS.EMPTY' : `BOOKINGS.EMPTY_${this.tab()}`));
  protected readonly activeFilters = computed(() => {
    const { statuses, paymentMethods, sources, barberId, dateFrom, dateTo } = this.service.query();
    return Number(!!statuses) + Number(!!paymentMethods) + Number(!!sources) + Number(barberId !== undefined) + Number(!!dateFrom) + Number(!!dateTo);
  });

  constructor() {
    effect(() => {
      const customer = this.customerId();
      const coupon = this.couponId();
      const selected = this.branches.selected()?.id;
      untracked(() => {
        // One customer's or one coupon's bookings are looked at across every branch.
        const branchId = customer || coupon ? undefined : selected;
        const tab = customer || coupon ? BookingTab.All : this.tab();
        this.service.setFilters({ tab, branchId, customerId: customer ? Number(customer) : undefined, couponId: coupon ? Number(coupon) : undefined, barberId: undefined });
        this.service.unpaidCount(branchId).subscribe(({ meta }) => this.unpaid.set(meta?.totalCount ?? 0));
        this.barberRepository
          .list({ pageNumber: 1, pageSize: 100, branchId: selected })
          .subscribe(({ data }) => this.barbers.set((data ?? []).map((barber) => ({ value: barber.id, label: barber.fullName }))));
      });
    });
  }

  /** Kept while the rows reload, so the name does not flash back to the number. */
  protected readonly customerName = linkedSignal<{ id: string; name?: string }, string>({
    source: () => ({ id: this.customerId() ?? '', name: this.service.rows()[0]?.customer.fullName }),
    computation: ({ id, name }, previous) => name ?? (previous?.source.id === id ? previous.value : `#${id}`),
  });

  protected showAll(): void {
    void this.router.navigate([], { queryParams: {}, replaceUrl: true });
  }

  protected pick(tab: BookingTab): void {
    this.service.setFilters({ tab, completedUnpaid: undefined });
  }

  protected filterStatus(value: unknown): void {
    this.service.setFilters({ statuses: value === undefined ? undefined : [Number(value)] });
  }

  protected filterMethod(value: unknown): void {
    this.service.setFilters({ paymentMethods: value === undefined ? undefined : [Number(value)] });
  }

  protected filterSource(value: unknown): void {
    this.service.setFilters({ sources: value === undefined ? undefined : [Number(value)] });
  }

  /** A shortcut over every day: an unpaid visit is rarely today's alone. */
  protected toggleUnpaid(): void {
    const on = !this.unpaidOnly();
    this.service.setFilters({ completedUnpaid: on || undefined, tab: on ? BookingTab.All : BookingTab.Today });
  }

  protected newBooking(): void {
    void this.router.navigate(['/bookings/new']);
  }

  /** «Not paid yet» means nothing on a visit that never happened. */
  protected unpaidBadge({ payment, status }: BookingListItem): boolean {
    return payment.method === PaymentMethod.Salon && !payment.isPaid && status !== BookingStatus.Cancelled && status !== BookingStatus.NoShow;
  }

  protected filterBarber(value: unknown): void {
    this.service.setFilters({ barberId: value === undefined ? undefined : Number(value) });
  }

  protected filterDate(key: 'dateFrom' | 'dateTo', date: Date | null): void {
    this.service.setFilters({ [key]: toIsoDay(date) ?? undefined });
  }

  protected clear(): void {
    this.service.setFilters({ statuses: undefined, paymentMethods: undefined, sources: undefined, completedUnpaid: undefined, barberId: undefined, dateFrom: undefined, dateTo: undefined });
  }

  protected open(row: { id: number }): void {
    void this.router.navigate(['/bookings', row.id]);
  }
}
