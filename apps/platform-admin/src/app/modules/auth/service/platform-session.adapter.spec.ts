import { TestBed } from '@angular/core/testing';
import { SessionStore } from '@shared/core/session/session.store';
import { AuthAccess } from '@shared/modules/auth/model/auth.model';
import { PlatformSessionAdapter } from './platform-session.adapter';

const SALON = { id: 1, nameAr: 'محل', nameEn: 'Salon', logoUrl: null };
const access = (role: string, salon: AuthAccess['salon'] = null): AuthAccess => ({ role, salon, permissions: [], allBranches: false, branches: [] });

describe('PlatformSessionAdapter', () => {
  const adapter = () => TestBed.inject(PlatformSessionAdapter);

  it('lets in only an account that belongs to no salon, whatever its role is called', () => {
    expect(adapter().accepts(access('PlatformOwner'))).toBe(true);
    expect(adapter().accepts(access('Any name'))).toBe(true);
    expect(adapter().accepts(access('PlatformOwner', SALON))).toBe(false);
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
