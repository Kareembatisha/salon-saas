import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { BarChart } from '@shared/components/bar-chart/bar-chart';
import { LoadError } from '@shared/components/load-error/load-error';
import { PageHeader } from '@shared/components/page-header/page-header';
import { Skeleton } from '@shared/components/skeleton/skeleton';
import { StatCard } from '@shared/components/stat-card/stat-card';
import { StatusBadge } from '@shared/components/status-badge/status-badge';
import { dateLabels } from '@shared/core/i18n/date-labels';
import { localizedName } from '@shared/core/i18n/localized-name';
import { translations } from '@shared/core/i18n/translations';
import { asUtc, cairoToday, dayMonth } from '@shared/utils/date';
import { dayText } from '../../../../utils/day-text';
import { RequestStatus } from '../../../requests/model/request.model';
import { SalonIssue, SalonToFollow } from '../../model/overview.model';
import { OverviewService } from '../../service/overview.service';
import { ISSUE_TONES, dailyBars, daysSince, missingSteps } from '../../utils/overview';

@Component({
  selector: 'app-overview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TranslatePipe, BarChart, LoadError, PageHeader, Skeleton, StatCard, StatusBadge],
  templateUrl: './overview.html',
  styleUrl: './overview.scss',
})
export class Overview {
  protected readonly service = inject(OverviewService);
  private readonly t = translations();
  private readonly when = dateLabels();
  protected readonly name = localizedName();
  protected readonly day = dayText();
  protected readonly tones = ISSUE_TONES;
  protected readonly Status = RequestStatus;
  protected readonly today = `${cairoToday()}T12:00:00Z`;
  protected readonly date = (value: string) => this.when.long(value);

  protected readonly bars = computed(() => dailyBars(this.service.overview()?.dailyBookings ?? []));

  protected readonly attention = computed(() => {
    const need = this.service.overview()?.needsAttention;
    if (!need) return [];
    return [
      { key: 'NEW_REQUESTS', count: need.newRequestsCount, link: '/requests', tone: 'warning' },
      { key: 'CONTACTED', count: need.contactedRequestsCount, link: '/requests', tone: 'neutral' },
      { key: 'MESSAGES', count: need.newSupportMessagesCount, link: '/support', tone: 'primary' },
    ];
  });

  protected readonly figures = computed(() => {
    const data = this.service.overview();
    if (!data) return [];
    const { salons, bookings, customers } = data;
    const change = bookings.last7Days - bookings.previous7Days;
    return [
      {
        label: this.t('OVERVIEW.USING'),
        value: this.t('OVERVIEW.USING_OF', { using: salons.usingSystemCount, active: salons.activeCount }),
        hint: this.t('OVERVIEW.USING_HINT', { suspended: salons.suspendedCount, added: salons.newThisMonthCount }),
      },
      {
        label: this.t('OVERVIEW.BOOKINGS_7'),
        value: bookings.last7Days,
        hint: this.t('OVERVIEW.THAN_LAST_WEEK', { change: `${change > 0 ? '+' : ''}${change}` }),
        tone: change < 0 ? ('bad' as const) : ('good' as const),
      },
      {
        label: this.t('OVERVIEW.APP_BOOKINGS'),
        value: bookings.last7Days - bookings.fromSalon - bookings.fromPhone,
        hint: this.t('OVERVIEW.STAFF_BOOKINGS', { salon: bookings.fromSalon, phone: bookings.fromPhone }),
      },
      {
        label: this.t('OVERVIEW.CUSTOMERS'),
        value: customers.totalCount,
        hint: this.t('OVERVIEW.NEW_CUSTOMERS', { count: customers.newLast7Days }),
        tone: 'good' as const,
      },
    ];
  });

  constructor() {
    this.service.load();
  }

  /** What there is to say about a salon beside its problem. */
  protected detail(salon: SalonToFollow): string {
    switch (salon.issue) {
      case SalonIssue.NeverSignedIn: {
        const { count, form } = daysSince(asUtc(salon.createdAt));
        return this.t('OVERVIEW.ADDED_AGO', { ago: this.t(`DAYS.AGO_${form}`, { count }) });
      }
      case SalonIssue.SetupIncomplete:
        return this.t('OVERVIEW.MISSING', {
          items: missingSteps(salon.setup)
            .map((step) => this.t(`SALONS.STEP_${step}`))
            .join(this.t('COMMON.LIST_AND')),
        });
      default:
        return salon.lastBookingAt
          ? this.t('OVERVIEW.LAST_BOOKING', { date: dayMonth(cairoToday(new Date(asUtc(salon.lastBookingAt)))) })
          : this.t('SALONS.NO_BOOKING');
    }
  }
}
