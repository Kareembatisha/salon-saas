import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, Subscription, catchError, map, merge, of, switchMap, timer } from 'rxjs';
import { followBranch } from '../../../shared/branch/follow-branch';
import { OVERVIEW_REPOSITORY } from '../repository/overview.repository';

const REFRESH_MS = 60_000;

/**
 * The sidebar badges. Follows the header's branch, reads again every minute and
 * after an action that changes the numbers. A failed read keeps the last ones.
 */
@Injectable({ providedIn: 'root' })
export class BadgeCountersService {
  private readonly repository = inject(OVERVIEW_REPOSITORY);
  private readonly destroyRef = inject(DestroyRef);
  private readonly state = signal<Readonly<Record<string, number>>>({});
  /** Keyed by sidebar item id. */
  readonly counts = this.state.asReadonly();

  private readonly changed = new Subject<void>();
  private branchId: number | undefined;
  private polling?: Subscription;

  /** Call from the shell, in an injection context. */
  start(): void {
    this.stop();
    this.polling = merge(timer(0, REFRESH_MS), this.changed)
      .pipe(
        switchMap(() => this.repository.counters(this.branchId).pipe(catchError(() => of(null)))),
        map((res) => res?.data),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((data) => {
        if (!data) return;
        this.state.set({
          bookings: data.todayBookingsCount,
          'card-refunds': data.cardRefundIssuesCount,
          reviews: data.lowRatingsCount,
        });
      });

    followBranch((branchId) => {
      if (branchId === this.branchId) return;
      this.branchId = branchId;
      this.refresh();
    });
  }

  refresh(): void {
    this.changed.next();
  }

  stop(): void {
    this.polling?.unsubscribe();
    this.polling = undefined;
    this.state.set({});
  }
}
