import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, signal, untracked } from '@angular/core';
import { LoadError } from '@shared/components/load-error/load-error';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { SkeletonModule } from 'primeng/skeleton';
import { BarChart } from '@shared/components/bar-chart/bar-chart';
import { PageHeader } from '@shared/components/page-header/page-header';
import { State } from '@shared/components/state/state';
import { StatusBadge } from '@shared/components/status-badge/status-badge';
import { AuthGateway } from '@shared/core/auth/auth-gateway';
import { FeedbackService } from '@shared/core/feedback/feedback.service';
import { PERMISSIONS } from '../../../../shared/auth/permissions';
import { BranchStore } from '../../../../shared/branch/branch.store';
import { dateLabels } from '@shared/core/i18n/date-labels';
import { translations } from '@shared/core/i18n/translations';
import { BookingsService } from '../../../bookings/service/bookings.service';
import { NowBoard } from '../../components/now-board/now-board';
import { TodaySummary } from '../../components/today-summary/today-summary';
import { HourState } from '../../model/overview.model';
import { OverviewService } from '../../service/overview.service';
import { BoardNext, BoardSession, nowBoard } from '../../utils/now-board';

/** Amounts stay hidden on this device until shown again. */
const HIDE_MONEY_KEY = 'sp.overview.hideMoney';
const REFRESH_EVERY = 60_000;

/** Today in one branch: what waits for an action, what is happening now and how the day is going. */
@Component({
  selector: 'app-overview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TranslatePipe, ButtonModule, SkeletonModule, BarChart, PageHeader, State, StatusBadge, NowBoard, TodaySummary, LoadError],
  templateUrl: './overview.html',
  styleUrl: './overview.scss',
})
export class Overview {
  private readonly feedback = inject(FeedbackService);
  private readonly auth = inject(AuthGateway);
  private readonly bookings = inject(BookingsService);
  private readonly branches = inject(BranchStore);
  protected readonly service = inject(OverviewService);
  private readonly t = translations();
  protected readonly when = dateLabels();

  protected readonly noBranches = computed(() => !this.branches.branches().length);
  protected readonly canViewBookings = computed(() => this.auth.hasAnyPermission([PERMISSIONS.Booking.View]));
  protected readonly canManage = computed(() => this.auth.hasAnyPermission([PERMISSIONS.Booking.Manage]));
  protected readonly canViewReviews = computed(() => this.auth.hasAnyPermission([PERMISSIONS.Review.View]));
  protected readonly board = computed(() => {
    const data = this.service.data();
    return data ? nowBoard(data) : { rows: [], off: [] };
  });
  protected readonly bars = computed(() =>
    (this.service.data()?.hours.items ?? []).map((item) => ({
      label: this.hourName(item.hour),
      axis: this.hourName(item.hour),
      value: item.count,
      muted: item.state === HourState.Upcoming,
      past: item.state === HourState.Past,
      current: item.state === HourState.Current,
    })),
  );
  protected readonly peak = computed(() => {
    const hours = this.service.data()?.hours;
    return hours && hours.peakHour !== null ? { hour: this.hourName(hours.peakHour), count: hours.peakCount } : null;
  });

  protected readonly moneyHidden = signal(localStorage.getItem(HIDE_MONEY_KEY) === '1');

  constructor() {
    this.branches.requireOne(true);
    effect(() => {
      this.branches.selectedId();
      untracked(() => this.load());
    });
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible' && !this.service.loading()) this.load();
    }, REFRESH_EVERY);
    inject(DestroyRef).onDestroy(() => {
      clearInterval(timer);
      this.branches.requireOne(false);
    });
  }

  private hourName(hour: number): string {
    this.t('OVERVIEW.TITLE');
    return this.when.clock(`${String(hour % 24).padStart(2, '0')}:00:00`, false);
  }

  /** "10 ص" on the hour, "10:30 ص" otherwise. */
  protected shortTime(value: string): string {
    return this.when.clock(value, value.slice(3, 5) !== '00');
  }

  protected hide(amount: number): string {
    return this.moneyHidden() ? '•••' : amount.toLocaleString('en-US');
  }

  protected toggleMoney(): void {
    this.moneyHidden.update((hidden) => !hidden);
    localStorage.setItem(HIDE_MONEY_KEY, this.moneyHidden() ? '1' : '0');
  }

  protected load(): void {
    const id = this.branches.selectedId();
    if (id) this.service.load(id);
  }

  protected async start(job: BoardNext): Promise<void> {
    const params = { number: job.bookingNumber, name: job.customerName };
    if (!(await this.feedback.confirm(this.t('BOOKINGS.START_TITLE'), this.t('BOOKINGS.START_BODY', params)))) return;
    this.bookings.start(job.bookingId).subscribe((result) => result && this.load());
  }

  protected async finish(job: BoardSession): Promise<void> {
    const params = { number: job.bookingNumber, name: job.customerName };
    if (!(await this.feedback.confirm(this.t('BOOKINGS.END_TITLE'), this.t('BOOKINGS.END_BODY', params)))) return;
    this.bookings.complete(job.bookingId).subscribe((result) => result && this.load());
  }
}
