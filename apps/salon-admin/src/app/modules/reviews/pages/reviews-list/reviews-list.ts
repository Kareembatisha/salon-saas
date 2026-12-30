import { NoResults } from '@shared/components/no-results/no-results';
import { Skeleton } from '@shared/components/skeleton/skeleton';
import { LoadError } from '@shared/components/load-error/load-error';
import { ChangeDetectionStrategy, Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { HasPermission } from '../../../../shared/auth/has-permission.directive';
import { PERMISSIONS } from '../../../../shared/auth/permissions';
import { FilterSelect } from '@shared/components/filter-select/filter-select';
import { ListToolbar } from '@shared/components/list-toolbar/list-toolbar';
import { PageHeader } from '@shared/components/page-header/page-header';
import { SidePanel } from '@shared/components/side-panel/side-panel';
import { State } from '@shared/components/state/state';
import { TextareaField } from '@shared/components/textarea-field/textarea-field';
import { FormsModule } from '@angular/forms';
import { BranchStore } from '../../../../shared/branch/branch.store';
import { translations } from '@shared/core/i18n/translations';
import { FeedbackService } from '@shared/core/feedback/feedback.service';
import { BARBER_REPOSITORY } from '../../../barbers/repository/barber.repository';
import { ReviewCard } from '../../components/review-card/review-card';
import { Review, ReviewTab } from '../../model/review.model';
import { ReviewsService } from '../../service/reviews.service';

@Component({
  selector: 'app-reviews-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NoResults, 
    FormsModule, TranslatePipe, ButtonModule, PaginatorModule, FilterSelect, ListToolbar, PageHeader, SidePanel, State,
    TextareaField, ReviewCard, ToggleSwitchModule, HasPermission, LoadError, Skeleton,
  ],
  templateUrl: './reviews-list.html',
})
export class ReviewsList {
  protected readonly service = inject(ReviewsService);
  private readonly barberRepository = inject(BARBER_REPOSITORY);
  private readonly branches = inject(BranchStore);
  private readonly t = translations();
  private readonly feedback = inject(FeedbackService);

  protected readonly can = PERMISSIONS.Review;
  protected readonly tabs = [ReviewTab.Visible, ReviewTab.Reported, ReviewTab.Hidden];
  protected readonly hiding = signal<number[]>([]);
  protected readonly selected = signal<number[]>([]);
  /** The selected reviews still on screen: a tab or page change drops the rest. */
  protected readonly picked = computed(() => this.service.rows().filter((review) => this.selected().includes(review.id)));
  protected readonly note = signal('');
  protected readonly barbers = signal<{ value: number; label: string }[]>([]);
  protected readonly stars = computed(() => [5, 4, 3, 2, 1].map((value) => ({ value, label: value < 3 ? this.t(`REVIEWS.STARS_${value}`) : this.t('REVIEWS.STARS', { count: value }) })));
  /** Each tab says what it is waiting for. */
  protected readonly emptyKey = computed(() => ({ [ReviewTab.Hidden]: 'EMPTY_HIDDEN', [ReviewTab.Reported]: 'EMPTY_REPORTS' })[this.service.query().tab as number] ?? 'EMPTY');
  protected readonly activeFilters = computed(() => {
    const { barberId, stars, lowRatingOnly } = this.service.query();
    return Number(barberId !== undefined) + Number(stars !== undefined) + Number(!!lowRatingOnly);
  });

  constructor() {
    effect(() => {
      const branchId = this.branches.selected()?.id;
      untracked(() => {
        this.service.setFilters({ branchId, barberId: undefined });
        this.barberRepository
          .list({ pageNumber: 1, pageSize: 100, branchId })
          .subscribe(({ data }) => this.barbers.set((data ?? []).map((b) => ({ value: b.id, label: b.fullName }))));
      });
    });
  }

  protected filter(key: 'barberId' | 'stars', value: unknown): void {
    this.service.setFilters({ [key]: value === undefined ? undefined : Number(value) });
  }

  protected turn({ page = 0 }: PaginatorState): void {
    this.service.setPage(page + 1);
  }

  protected toggle(id: number): void {
    this.selected.update((ids) => (ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]));
  }

  protected selectPage(on: boolean): void {
    this.selected.set(on ? this.service.rows().map((review) => review.id) : []);
  }

  protected askToHide(ids: number[]): void {
    this.note.set('');
    this.hiding.set(ids);
  }

  protected hide(): void {
    this.apply(this.service.hide(this.hiding(), this.note().trim() || undefined));
  }

  protected show(ids: number[]): void {
    this.apply(this.service.show(ids));
  }

  protected async dismiss(ids: number[]): Promise<void> {
    const many = ids.length > 1 ? '_MANY' : '';
    const confirmed = await this.feedback.confirm(this.t(`REVIEWS.DISMISS_TITLE${many}`), this.t(`REVIEWS.DISMISS_BODY${many}`), 'REVIEWS.DISMISS');
    if (confirmed) this.apply(this.service.dismissReports(ids));
  }

  protected ids(match: (review: Review) => boolean): number[] {
    return this.picked().filter(match).map((review) => review.id);
  }

  protected readonly visible = (review: Review) => !review.isHidden;
  protected readonly concealed = (review: Review) => review.isHidden;
  protected readonly reported = (review: Review) => review.openReportsCount > 0;

  private apply(request: ReturnType<ReviewsService['show']>): void {
    request.subscribe((result) => {
      if (!result) return;
      this.hiding.set([]);
      this.selected.set([]);
    });
  }
}
