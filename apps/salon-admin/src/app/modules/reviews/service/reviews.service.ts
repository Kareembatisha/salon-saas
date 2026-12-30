import { Injectable, inject } from '@angular/core';
import { BadgeCountersService } from '../../overview/service/badge-counters.service';
import { tap } from 'rxjs';
import { ListService } from '@shared/core/list/list-service';
import { Review, ReviewTab, ReviewsQuery } from '../model/review.model';
import { REVIEW_REPOSITORY } from '../repository/review.repository';

@Injectable({ providedIn: 'root' })
export class ReviewsService extends ListService<Review, ReviewsQuery> {
  private readonly repository = inject(REVIEW_REPOSITORY);
  private readonly badges = inject(BadgeCountersService);

  constructor() {
    super();
    this.setFilters({ tab: ReviewTab.Visible });
  }

  protected fetch(query: ReviewsQuery) {
    return this.repository.list({ ...query, tab: query.tab ?? ReviewTab.Visible });
  }

  hide(ids: number[], note?: string) {
    return this.mutate(this.repository.hide(ids, note).pipe(tap(() => this.badges.refresh())), 'REVIEWS.HIDDEN', true);
  }

  show(ids: number[]) {
    return this.mutate(this.repository.show(ids).pipe(tap(() => this.badges.refresh())), 'REVIEWS.SHOWN', true);
  }

  dismissReports(ids: number[]) {
    return this.mutate(this.repository.dismissReports(ids).pipe(tap(() => this.badges.refresh())), 'REVIEWS.DISMISSED', true);
  }
}
