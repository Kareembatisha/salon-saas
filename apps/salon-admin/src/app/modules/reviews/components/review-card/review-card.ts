import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, computed, inject, input, output, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthGateway } from '@shared/core/auth/auth-gateway';
import { ButtonModule } from 'primeng/button';
import { StatusBadge } from '@shared/components/status-badge/status-badge';
import { HasPermission } from '../../../../shared/auth/has-permission.directive';
import { PERMISSIONS } from '../../../../shared/auth/permissions';
import { dateLabels } from '@shared/core/i18n/date-labels';
import { localizedName } from '@shared/core/i18n/localized-name';
import { translations } from '@shared/core/i18n/translations';
import { Review } from '../../model/review.model';

@Component({
  selector: 'app-review-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ButtonModule, RouterLink, TranslatePipe, StatusBadge, HasPermission],
  templateUrl: './review-card.html',
  styleUrl: './review-card.scss',
})
export class ReviewCard {
  readonly review = input.required<Review>();
  readonly selected = input(false);
  readonly toggled = output<void>();
  readonly hidden = output<void>();
  readonly shown = output<void>();
  readonly dismissed = output<void>();
  protected readonly can = PERMISSIONS.Review;
  protected readonly when = dateLabels();
  protected readonly name = localizedName();
  private readonly auth = inject(AuthGateway);
  private readonly t = translations();
  private readonly comment = viewChild<ElementRef<HTMLElement>>('comment');

  protected readonly expanded = signal(false);
  protected readonly allReports = signal(false);
  protected readonly allItems = signal(false);
  /** The comment is longer than the two lines it is given. */
  protected readonly overflowing = signal(false);

  protected readonly canSeeBooking = computed(() => this.auth.hasAnyPermission([PERMISSIONS.Booking.View]));
  protected readonly canSeeCustomer = computed(() => this.auth.hasAnyPermission([PERMISSIONS.Customer.View]));
  protected readonly scores = computed(() => {
    const review = this.review();
    return [
      { label: 'BARBERS.BARBER', who: review.barberName, rating: review.barberRating },
      { label: 'REVIEWS.BRANCH', who: this.name({ nameAr: review.branchNameAr, nameEn: review.branchNameEn }), rating: review.branchRating },
    ];
  });
  /** The first two services, and how many more there are. */
  protected readonly items = computed(() => {
    const names = this.review().items.map((item) => this.name(item));
    const shown = this.allItems() ? names : names.slice(0, 2);
    return { shown: shown.join(' · '), rest: names.length - shown.length };
  });

  constructor() {
    const destroy = inject(DestroyRef);
    // Two lines hold less on a phone, so the card measures instead of counting letters.
    afterNextRender(() => {
      const element = this.comment()?.nativeElement;
      if (!element || typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(() => {
        if (!this.expanded()) this.overflowing.set(element.scrollHeight > element.clientHeight + 1);
      });
      observer.observe(element);
      destroy.onDestroy(() => observer.disconnect());
    });
  }

  protected stars(count: number): string {
    return count < 3 ? this.t(`REVIEWS.STARS_${count}`) : this.t('REVIEWS.STARS', { count });
  }
}
