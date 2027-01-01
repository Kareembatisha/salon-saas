import { Injectable, inject, signal } from '@angular/core';
import { Overview } from '../model/overview.model';
import { OVERVIEW_REPOSITORY } from '../repository/overview.repository';

/** The home page's one read. */
@Injectable({ providedIn: 'root' })
export class OverviewService {
  private readonly repository = inject(OVERVIEW_REPOSITORY);

  private readonly data = signal<Overview | null>(null);
  private readonly failure = signal(false);

  readonly overview = this.data.asReadonly();
  readonly failed = this.failure.asReadonly();

  load(): void {
    this.failure.set(false);
    this.repository.get().subscribe({
      next: ({ data }) => this.data.set(data),
      error: () => this.failure.set(true),
    });
  }
}
