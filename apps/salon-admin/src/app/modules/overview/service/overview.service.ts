import { Injectable, inject, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { OverviewData } from '../model/overview.model';
import { OVERVIEW_REPOSITORY } from '../repository/overview.repository';

@Injectable({ providedIn: 'root' })
export class OverviewService {
  private readonly repository = inject(OVERVIEW_REPOSITORY);
  private request?: Subscription;

  private readonly _data = signal<OverviewData | null>(null);
  private readonly _loading = signal(false);
  private readonly _failed = signal(false);
  readonly data = this._data.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly failed = this._failed.asReadonly();

  load(branchId: number): void {
    this.request?.unsubscribe();
    // Another branch's numbers must not stay under this branch's name.
    if (this._data()?.branch.id !== branchId) this._data.set(null);
    this._loading.set(true);
    this._failed.set(false);
    this.request = this.repository.get(branchId).subscribe({
      next: ({ data }) => {
        this._data.set(data);
        this._loading.set(false);
      },
      error: () => {
        this._failed.set(true);
        this._loading.set(false);
      },
    });
  }
}
