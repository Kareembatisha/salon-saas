import { effect, inject, untracked } from '@angular/core';
import { BranchStore } from './branch.store';

/** Runs now and whenever the header's branch changes. `undefined` means all branches. Call in a constructor. */
export function followBranch(changed: (branchId: number | undefined) => void): void {
  const branches = inject(BranchStore);
  effect(() => {
    const id = branches.selectedId() ?? undefined;
    untracked(() => changed(id));
  });
}
