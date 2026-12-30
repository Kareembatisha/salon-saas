import { TestBed } from '@angular/core/testing';
import { SessionStore } from '@shared/core/session/session.store';
import { AuthAccess } from '@shared/modules/auth/model/auth.model';
import { PlatformSessionAdapter } from './platform-session.adapter';

const access = (role: string): AuthAccess => ({ role, permissions: [], allBranches: true, branches: [] });

describe('PlatformSessionAdapter', () => {
  const adapter = () => TestBed.inject(PlatformSessionAdapter);

  it('lets only the platform owner in', () => {
    expect(adapter().accepts(access('PlatformOwner'))).toBe(true);
    for (const role of ['platformowner', 'SalonOwner', 'صاحب الصالون', '']) expect(adapter().accepts(access(role))).toBe(false);
  });

  it('keeps its sign-in apart from the salon dashboard', () => {
    expect(adapter().storagePrefix).not.toBe('sp');
  });

  it('shows the platform and clears it on sign-out', () => {
    const sessions = TestBed.inject(SessionStore);
    adapter().apply({ ...access('PlatformOwner'), user: { id: 1, fullName: 'A', email: 'a@b.co', imageUrl: null } });
    expect(sessions.session()?.user.role.en).toBe('Platform owner');
    adapter().forget();
    expect(sessions.session()).toBeNull();
  });
});
