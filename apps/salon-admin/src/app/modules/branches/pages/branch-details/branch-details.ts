import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { Breadcrumb } from '@shared/components/breadcrumb/breadcrumb';
import { PageFailure, PageState } from '@shared/components/page-state/page-state';
import { Skeleton } from '@shared/components/skeleton/skeleton';
import { FeedbackService } from '@shared/core/feedback/feedback.service';
import { LanguageService } from '@shared/core/i18n/language.service';
import { HasPermission } from '../../../../shared/auth/has-permission.directive';
import { PERMISSIONS } from '../../../../shared/auth/permissions';
import { BranchStore } from '../../../../shared/branch/branch.store';
import { dateLabels } from '@shared/core/i18n/date-labels';
import { localizedName } from '@shared/core/i18n/localized-name';
import { translations } from '@shared/core/i18n/translations';
import { VisibilitySwitch } from '../../components/visibility-switch/visibility-switch';
import { BranchDetails } from '../../model/branch.model';
import { BranchesService } from '../../service/branches.service';
import { cairoNow, clockLabel, closesNextDay, openUntil, shortTime, sortHours } from '../../utils/branch-hours';

@Component({
  selector: 'app-branch-details',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TranslatePipe, ButtonModule, Breadcrumb, PageState, Skeleton, HasPermission, VisibilitySwitch],
  templateUrl: './branch-details.html',
  styleUrl: './branch-details.scss',
})
export class BranchDetailsPage {
  private readonly service = inject(BranchesService);
  private readonly router = inject(Router);
  private readonly feedback = inject(FeedbackService);
  private readonly languages = inject(LanguageService);
  private readonly branchStore = inject(BranchStore);
  private readonly title = inject(Title);
  private readonly when = dateLabels();
  private readonly t = translations();

  readonly id = input.required<string>();

  protected readonly can = PERMISSIONS.Branch;
  protected readonly name = localizedName();
  protected readonly busy = this.service.busy;
  protected readonly branch = signal<BranchDetails | null>(null);
  protected readonly failed = signal<PageFailure | null>(null);
  protected readonly needsChair = signal(false);
  /** Read with the branch; the page does not tick. */
  private readonly now = signal(new Date());

  protected readonly otherName = computed(() => {
    const branch = this.branch();
    return (this.languages.language() === 'ar' ? branch?.nameEn : branch?.nameAr) ?? '';
  });
  protected readonly crumbs = computed(() => [
    { label: this.t('BRANCHES.TITLE'), link: '/branches' },
    { label: this.branch() ? this.name(this.branch()!) : '' },
  ]);
  protected readonly openNow = computed(() => openUntil(this.branch()?.workingHours ?? [], this.now()));
  protected readonly week = computed(() => {
    const today = cairoNow(this.now()).day;
    return sortHours(this.branch()?.workingHours ?? []).map((hour) => ({
      dayOfWeek: hour.dayOfWeek,
      isOpen: hour.isOpen,
      isToday: hour.dayOfWeek === today,
      time: hour.isOpen ? `${this.clock(hour.openTime)} – ${this.clock(hour.closeTime)}` : this.t('BRANCHES.DAY_OFF'),
      overnight: closesNextDay(hour),
    }));
  });
  /** «6 of 7 days · off: Friday». */
  protected readonly daysSummary = computed(() => {
    const week = this.week();
    const off = week.filter((day) => !day.isOpen);
    if (!off.length) return this.t('BRANCHES.OPEN_EVERY_DAY');
    const count = this.t('BRANCHES.OPEN_DAYS_VALUE', { count: week.length - off.length, total: week.length });
    const separator = this.languages.language() === 'ar' ? '، ' : ', ';
    return `${count} · ${this.t('BRANCHES.DAYS_OFF', { days: off.map((day) => this.t('DAYS.' + day.dayOfWeek)).join(separator) })}`;
  });
  /** Whether it is open now, and until or from when. */
  protected readonly openLabel = computed(() => {
    const until = this.openNow();
    if (until) return this.t('BRANCHES.OPEN_UNTIL', { time: this.clock(until) });
    const { day, time } = cairoNow(this.now());
    const today = this.branch()?.workingHours.find((hour) => hour.dayOfWeek === day);
    if (!today?.isOpen) return this.t('BRANCHES.DAY_OFF_TODAY');
    return time < shortTime(today.openTime) ? this.t('BRANCHES.OPENS_AT', { time: this.clock(today.openTime) }) : this.t('BRANCHES.CLOSED_NOW');
  });

  constructor() {
    effect(() => {
      this.id();
      untracked(() => {
        this.branch.set(null);
        this.load();
      });
    });
    effect(() => {
      const branch = this.branch();
      this.title.setTitle(branch ? this.name(branch) : this.t('BRANCHES.TITLE'));
    });
  }

  protected load(): void {
    this.failed.set(null);
    const id = Number(this.id());
    this.service.byId(id).subscribe({
      next: ({ data }) => {
        this.now.set(new Date());
        this.branch.set(data);
        if (data && !data.isVisible) this.service.hasActiveChair(id).subscribe((has) => this.needsChair.set(!has));
      },
      error: (error: HttpErrorResponse) => this.failed.set(error.status === 404 ? 'missing' : 'error'),
    });
  }

  protected day(value: string): string {
    return this.when.full(value);
  }

  protected pickBranch(id: number): void {
    this.branchStore.select(id);
  }

  protected toggle(branch: BranchDetails): void {
    this.service.toggleStatus(branch).subscribe(() => this.load());
  }

  protected async remove(branch: BranchDetails): Promise<void> {
    if (!(await this.feedback.confirmDelete(this.name(branch)))) return;
    this.service.delete(branch.id).subscribe((result) => result && void this.router.navigateByUrl('/branches'));
  }

  private clock(time: string | null): string {
    return clockLabel(time, this.languages.language());
  }
}
