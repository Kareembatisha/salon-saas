import { DestroyRef, computed, inject } from '@angular/core';
import { localizedName } from '@shared/core/i18n/localized-name';
import { BranchStore } from './branch.store';

/**
 * For screens that work on one branch at a time: the chosen one, or the first
 * when the header says "all branches". Call in a field initializer.
 */
export function currentBranch() {
  const store = inject(BranchStore);
  // No "all branches" in the header while such a screen is open.
  store.requireOne(true);
  inject(DestroyRef).onDestroy(() => store.requireOne(false));
  const name = localizedName();
  const branch = computed(() => store.selected() ?? store.branches()[0] ?? null);
  return {
    id: computed(() => branch()?.id ?? 0),
    name: () => {
      const value = branch()?.name;
      return value ? name({ nameAr: value.ar, nameEn: value.en }) : '';
    },
  };
}
