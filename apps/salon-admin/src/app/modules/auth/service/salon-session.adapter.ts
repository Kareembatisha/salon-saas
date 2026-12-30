import { Injectable, inject } from '@angular/core';
import { SessionStore } from '@shared/core/session/session.store';
import { SessionAdapter, StoredAuth } from '@shared/modules/auth/service/session-adapter';
import { BranchStore } from '../../../shared/branch/branch.store';
import { SHELL_DATA } from '../../../shared/session/shell-data';

/** After signing in, the salon dashboard shows the salon and follows its branches. */
@Injectable({ providedIn: 'root' })
export class SalonSessionAdapter implements SessionAdapter {
  private readonly sessions = inject(SessionStore);
  private readonly branchStore = inject(BranchStore);
  private readonly shell = inject(SHELL_DATA);

  readonly storagePrefix = 'sp';

  accepts(): boolean {
    return true;
  }

  apply({ user, role, permissions, branches }: StoredAuth): void {
    const same = (text: string) => ({ ar: text, en: text });
    const { name, logoUrl, plan } = this.shell.salon;
    this.sessions.start({
      user: { name: same(user.fullName), role: same(role), email: user.email, phone: '' },
      workspace: { name, logoUrl },
      place: name,
      facts: [
        { labelKey: 'PROFILE.ROLE', value: same(role) },
        { labelKey: 'PROFILE.SALON', value: name },
        { labelKey: 'PROFILE.PLAN', value: plan, highlight: true },
      ],
      permissions,
    });
    this.branchStore.load(
      branches.map(({ id, nameAr, nameEn }) => ({ ...this.shell.branchDetails[id], id, name: { ar: nameAr, en: nameEn } })),
    );
  }

  forget(): void {
    this.sessions.end();
    this.branchStore.load([]);
  }
}
