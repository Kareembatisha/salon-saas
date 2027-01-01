import { HttpErrorResponse } from '@angular/common/http';
import { PageState } from '@shared/components/page-state/page-state';
import { Skeleton } from '@shared/components/skeleton/skeleton';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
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
import { CustomerDetails as Customer } from '../../model/customer.model';
import { CustomersService } from '../../service/customers.service';

@Component({
  selector: 'app-customer-details',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TranslatePipe, ButtonModule, Breadcrumb, StatCard, State, StatusBadge, Skeleton, PageState],
  templateUrl: './customer-details.html',
  styleUrl: './customer-details.scss',
})
export class CustomerDetails {
  private readonly service = inject(CustomersService);
  private readonly auth = inject(AuthGateway);

  readonly id = input.required<string>();
  private readonly t = translations();
  protected readonly crumbs = computed(() => {
    const list = { label: this.t('CUSTOMERS.TITLE'), link: '/customers' };
    const customer = this.customer();
    return customer ? [list, { label: customer.fullName }] : [list];
  });
  protected readonly canSeeBooking = computed(() => this.auth.hasAnyPermission([PERMISSIONS.Booking.View]));

  protected readonly when = dateLabels();
  protected readonly name = localizedName();
  protected readonly tone = statusTone;
  protected readonly label = statusKey;
  protected readonly customer = signal<Customer | null>(null);
  protected readonly failed = signal<'missing' | 'error' | null>(null);

  constructor() {
    effect(() => {
      this.id();
      untracked(() => {
        this.customer.set(null);
        this.load();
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

  /** The first service, and how many more came with it. */
  protected services(items: ItemName[]): string {
    if (!items.length) return '';
    const first = this.name(items[0]);
    return items.length > 1 ? `${first} +${items.length - 1}` : first;
  }
}
