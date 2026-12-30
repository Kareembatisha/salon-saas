import { HttpErrorResponse } from '@angular/common/http';
import { PageState } from '@shared/components/page-state/page-state';
import { Skeleton } from '@shared/components/skeleton/skeleton';
import { LoadError } from '@shared/components/load-error/load-error';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { PaginatorModule } from 'primeng/paginator';
import { Breadcrumb } from '@shared/components/breadcrumb/breadcrumb';
import { StatCard } from '@shared/components/stat-card/stat-card';
import { State } from '@shared/components/state/state';
import { StatusBadge } from '@shared/components/status-badge/status-badge';
import { AuthGateway } from '@shared/core/auth/auth-gateway';
import { PERMISSIONS } from '../../../../shared/auth/permissions';
import { dateLabels } from '@shared/core/i18n/date-labels';
import { localizedName } from '@shared/core/i18n/localized-name';
import { translations } from '@shared/core/i18n/translations';
import { ItemName } from '../../../bookings/model/booking.model';
import { statusKey, statusTone } from '../../../bookings/utils/booking-status';
import { CustomerDetails as Customer, PointsEntry, PointsEntryType } from '../../model/customer.model';
import { CustomersService } from '../../service/customers.service';

@Component({
  selector: 'app-customer-details',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TranslatePipe, ButtonModule, PaginatorModule, Breadcrumb, StatCard, State, StatusBadge, LoadError, Skeleton, PageState],
  templateUrl: './customer-details.html',
  styleUrl: './customer-details.scss',
})
export class CustomerDetails {
  private readonly service = inject(CustomersService);
  private readonly auth = inject(AuthGateway);

  readonly id = input.required<string>();
  /** The list that opened the page, when it is not the customers; from the route. */
  readonly from = input<string>();
  private readonly t = translations();
  protected readonly parent = computed(() =>
    this.from() === 'reviews' ? { label: this.t('REVIEWS.TITLE'), link: '/reviews' } : { label: this.t('CUSTOMERS.TITLE'), link: '/customers' },
  );
  protected readonly crumbs = computed(() => {
    const customer = this.customer();
    return customer ? [this.parent(), { label: customer.fullName }] : [this.parent()];
  });
  /** A booking opened from here stays under this page, so going back returns to the customer. */
  protected readonly basePath = computed(() => (this.from() === 'reviews' ? '/reviews/customers' : '/customers'));
  protected readonly canSeeBooking = computed(() => this.auth.hasAnyPermission([PERMISSIONS.Booking.View]));

  protected readonly when = dateLabels();
  protected readonly name = localizedName();
  protected readonly tone = statusTone;
  protected readonly label = statusKey;
  protected readonly Type = PointsEntryType;
  protected readonly customer = signal<Customer | null>(null);
  protected readonly failed = signal<'missing' | 'error' | null>(null);
  protected readonly tab = signal<'bookings' | 'points'>('bookings');
  protected readonly points = signal<PointsEntry[]>([]);
  protected readonly pointsState = signal<'loading' | 'ready' | 'error'>('loading');
  protected readonly pointsPage = signal(1);
  protected readonly pointsPages = signal(0);
  protected readonly pointsTotal = signal(0);

  constructor() {
    effect(() => {
      this.id();
      untracked(() => {
        this.customer.set(null);
        this.tab.set('bookings');
        this.load();
        this.loadPoints(1);
      });
    });
  }

  protected load(): void {
    this.failed.set(null);
    this.service.byId(Number(this.id())).subscribe({
      next: ({ data }) => this.customer.set(data),
      error: (error: HttpErrorResponse) => this.failed.set(error.status === 404 ? 'missing' : 'error'),
    });
  }

  protected loadPoints(page: number): void {
    this.pointsPage.set(page);
    this.pointsState.set('loading');
    this.service.points(Number(this.id()), page).subscribe({
      next: ({ data, meta }) => {
        this.points.set(data ?? []);
        this.pointsPages.set(meta?.totalPages ?? 0);
        this.pointsTotal.set(meta?.totalCount ?? 0);
        this.pointsState.set('ready');
      },
      error: () => this.pointsState.set('error'),
    });
  }

  /** The first service, and how many more came with it. */
  protected services(items: ItemName[]): string {
    if (!items.length) return '';
    const first = this.name(items[0]);
    return items.length > 1 ? `${first} +${items.length - 1}` : first;
  }
}
