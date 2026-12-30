import { Injectable, inject } from '@angular/core';
import { BRAND } from '@shared/brand/brand';
import { SessionStore } from '@shared/core/session/session.store';
import { AuthAccess } from '@shared/modules/auth/model/auth.model';
import { SessionAdapter, StoredAuth } from '@shared/modules/auth/service/session-adapter';

/** The role the API gives the platform's own accounts. */
const PLATFORM_OWNER = 'PlatformOwner';
const ROLE_NAME = { ar: 'مالك المنصة', en: 'Platform owner' };

/** Only the platform's accounts get in. The API refuses the rest with a 403 whatever the app does. */
@Injectable({ providedIn: 'root' })
export class PlatformSessionAdapter implements SessionAdapter {
  private readonly sessions = inject(SessionStore);

  readonly storagePrefix = 'sp-platform';

  accepts({ role }: AuthAccess): boolean {
    return role === PLATFORM_OWNER;
  }

  apply({ user, permissions }: StoredAuth): void {
    const same = (text: string) => ({ ar: text, en: text });
    this.sessions.start({
      user: { name: same(user.fullName), role: ROLE_NAME, email: user.email, phone: '' },
      workspace: { name: BRAND.name, logoUrl: BRAND.logoAccent },
      facts: [{ labelKey: 'PROFILE.ROLE', value: ROLE_NAME }],
      permissions,
    });
  }

  forget(): void {
    this.sessions.end();
  }
}
