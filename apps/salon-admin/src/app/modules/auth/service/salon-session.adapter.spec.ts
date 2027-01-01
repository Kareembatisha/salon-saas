import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { firstValueFrom, of } from 'rxjs';
import { SessionStore } from '@shared/core/session/session.store';
import { AUTH_REPOSITORY } from '@shared/modules/auth/repository/auth.repository';
import { AuthService } from '@shared/modules/auth/service/auth.service';
import { SESSION_ADAPTER } from '@shared/modules/auth/service/session-adapter';
import { PERMISSIONS } from '../../../shared/auth/permissions';
import { BranchStore } from '../../../shared/branch/branch.store';
import { AuthMockRepository } from '../repository/auth-mock.repository';
import { SalonSessionAdapter } from './salon-session.adapter';

describe('signing in to the salon dashboard', () => {
  beforeEach(() => localStorage.clear());

  function setup() {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AUTH_REPOSITORY, useClass: AuthMockRepository },
        { provide: SESSION_ADAPTER, useExisting: SalonSessionAdapter },
      ],
    });
    return TestBed.inject(AuthService);
  }
  const signIn = (auth: AuthService, email: string) => firstValueFrom(auth.login({ email, password: 'secret123' }));

  it('gives the owner every branch and permission', async () => {
    const auth = setup();
    expect(await signIn(auth, 'owner@salon.example')).toBeNull();
    expect(auth.allBranches()).toBe(true);
    expect(TestBed.inject(BranchStore).branches()).toHaveLength(3);
    expect(auth.hasAnyPermission([PERMISSIONS.Role.Delete])).toBe(true);
  });

  it('turns the platform account away and keeps nothing of it', async () => {
    const auth = setup();
    expect(await signIn(auth, 'platform@salon.example')).toBe('AUTH.NOT_ALLOWED');
    expect(localStorage.getItem('sp-access-token')).toBeNull();
  });

  it('heads the dashboard with the salon the account belongs to', async () => {
    await signIn(setup(), 'owner@salon.example');
    expect(TestBed.inject(SessionStore).session()?.workspace.name.en).toBe('Demo Salon');
  });

  it('limits a branch manager to their branch and permissions', async () => {
    const auth = setup();
    await signIn(auth, 'manager@salon.example');
    expect(auth.allBranches()).toBe(false);
    expect(TestBed.inject(BranchStore).branches().map((b) => b.id)).toEqual([1]);
    expect(auth.hasAnyPermission([PERMISSIONS.Role.View])).toBe(false);
  });

  it('keeps the existing storage keys, so nobody is signed out by an update', async () => {
    await signIn(setup(), 'owner@salon.example');
    expect(localStorage.getItem('sp-access-token')).toBeTruthy();
    expect(localStorage.getItem('sp-refresh-token')).toContain('owner@');
    setup();
    expect(TestBed.inject(SessionStore).session()?.user.email).toBe('owner@salon.example');
  });

  it('takes new branches from a refresh and drops a selection that is gone', async () => {
    const auth = setup();
    await signIn(auth, 'owner@salon.example');
    const branches = TestBed.inject(BranchStore);
    branches.select(3);
    vi.spyOn(TestBed.inject(AUTH_REPOSITORY), 'refreshToken').mockReturnValue(
      of({
        status: true,
        statusCode: 200,
        message: '',
        meta: null,
        errors: null,
        data: {
          accessToken: 'next',
          refreshToken: null,
          role: 'Branch Manager',
          salon: { id: 1, nameAr: 'صالون', nameEn: 'Salon', logoUrl: null },
          permissions: [PERMISSIONS.Branch.View],
          allBranches: false,
          branches: [{ id: 1, nameAr: 'المعادي', nameEn: 'Maadi' }],
        },
      }),
    );
    expect(await firstValueFrom(auth.refreshToken())).toBe(true);
    expect(branches.selectedId()).toBeNull();
    expect(auth.role()).toBe('Branch Manager');
    await firstValueFrom(auth.logout());
    expect(branches.branches()).toEqual([]);
  });
});
