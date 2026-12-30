import { Injectable, inject, signal } from '@angular/core';
import { SalonListItem, SalonStatus } from '../../salons/model/salon.model';
import { SALON_REPOSITORY } from '../../salons/repository/salon.repository';
import { STATISTICS_MONTHS, Statistics } from '../model/statistics.model';
import { STATISTICS_REPOSITORY } from '../repository/statistics.repository';

/** The home page: the numbers, and the sign-up requests waiting for an answer. */
@Injectable({ providedIn: 'root' })
export class OverviewService {
  private readonly statisticsRepository = inject(STATISTICS_REPOSITORY);
  private readonly salons = inject(SALON_REPOSITORY);

  private readonly stats = signal<Statistics | null>(null);
  private readonly waiting = signal<SalonListItem[] | null>(null);
  private readonly failure = signal(false);

  readonly statistics = this.stats.asReadonly();
  /** The newest few; the full count is in the statistics. */
  readonly requests = this.waiting.asReadonly();
  readonly failed = this.failure.asReadonly();

  load(): void {
    this.failure.set(false);
    this.statisticsRepository.get(STATISTICS_MONTHS).subscribe({
      next: ({ data }) => this.stats.set(data),
      error: () => this.failure.set(true),
    });
    this.salons.list({ status: SalonStatus.Pending, pageNumber: 1, pageSize: 5 }).subscribe({
      next: ({ data }) => this.waiting.set(data ?? []),
      error: () => this.failure.set(true),
    });
  }
}
