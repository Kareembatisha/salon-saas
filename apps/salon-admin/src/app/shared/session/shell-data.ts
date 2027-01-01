import { InjectionToken } from '@angular/core';
import { LocalizedName } from '@shared/core/session/session.store';
import { Branch } from '../branch/branch.store';

/**
 * What the layout shows that the sign-in answer does not carry yet: the salon's
 * plan (not decided) and today's branch figures.
 */
export interface ShellData {
  salon: { plan: LocalizedName };
  branchDetails: Readonly<Record<number, Omit<Branch, 'id' | 'name'>>>;
}

export const SHELL_DATA = new InjectionToken<ShellData>('SHELL_DATA', {
  providedIn: 'root',
  factory: () => ({
    salon: { plan: { ar: '—', en: '—' } },
    branchDetails: {},
  }),
});
