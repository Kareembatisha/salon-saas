import { Injectable, computed, signal } from '@angular/core';
import { readPreference, savePreference } from '@shared/utils/preference';
import { LocalizedName } from '../session/session.store';

export interface Branch {
  id: string;
  name: LocalizedName;
  area: LocalizedName;
  /** Today's closing time, already formatted; null when the branch is closed. */
  closesAt: LocalizedName | null;
  hours: LocalizedName;
  today: BranchDay;
}

export interface BranchDay {
  bookings: number;
  busyChairs: number;
  chairs: number;
  revenue: number;
}

const KEY = 'sp-branch';

/** The branch the dashboard is looking at. API calls will filter by `selectedId`. */
@Injectable({ providedIn: 'root' })
export class BranchStore {
  private readonly list = signal<readonly Branch[]>([]);
  private readonly chosen = signal(readPreference(KEY));
  readonly branches = this.list.asReadonly();
  /** Null means all branches, also when the saved branch no longer exists. */
  readonly selected = computed(() => this.list().find((branch) => branch.id === this.chosen()) ?? null);
  readonly selectedId = computed(() => this.selected()?.id ?? null);

  load(branches: readonly Branch[]): void {
    this.list.set(branches);
  }

  select(id: string | null): void {
    this.chosen.set(id);
    savePreference(KEY, id ?? '');
  }
}
