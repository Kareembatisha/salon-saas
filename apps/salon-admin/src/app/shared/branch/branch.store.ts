import { Injectable, computed, signal } from '@angular/core';
import { readPreference, savePreference } from '@shared/utils/preference';
import { LocalizedName } from '@shared/core/session/session.store';

export interface Branch {
  id: number;
  name: LocalizedName;
  // Not part of the sign-in answer: shown only when known.
  area?: LocalizedName;
  /** Today's closing time, already formatted; null when the branch is closed. */
  closesAt?: LocalizedName | null;
  hours?: LocalizedName;
  today?: BranchDay;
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
  private readonly chosen = signal(Number(readPreference(KEY)) || null);
  readonly branches = this.list.asReadonly();
  private readonly single = signal(false);
  /** True while the open page has no "all branches" view. */
  readonly oneOnly = this.single.asReadonly();
  /** Null means all branches, also when the saved branch no longer exists. */
  readonly selected = computed(
    () => this.list().find((branch) => branch.id === this.chosen()) ?? (this.single() ? (this.list()[0] ?? null) : null),
  );
  readonly selectedId = computed(() => this.selected()?.id ?? null);

  /** Shows the first branch instead of "all", without changing the saved choice. */
  requireOne(on: boolean): void {
    this.single.set(on);
  }

  load(branches: readonly Branch[]): void {
    this.list.set(branches);
  }

  /** A branch that was just added or renamed. */
  upsert(branch: Branch): void {
    this.list.update((list) =>
      list.some(({ id }) => id === branch.id)
        ? list.map((item) => (item.id === branch.id ? { ...item, ...branch } : item))
        : [...list, branch],
    );
  }

  remove(id: number): void {
    this.list.update((list) => list.filter((branch) => branch.id !== id));
  }

  select(id: number | null): void {
    this.chosen.set(id);
    savePreference(KEY, id === null ? '' : String(id));
  }
}
