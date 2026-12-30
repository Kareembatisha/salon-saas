import { inject, isDevMode } from '@angular/core';
import { Routes } from '@angular/router';
import { AuthGateway } from '@shared/core/auth/auth-gateway';
import { authGuard } from '@shared/core/guards/auth.guards';
import { NAV_ITEMS } from './layout/nav.config';
import { AUTH_ROUTES } from '@shared/modules/auth/auth.routes';
import { MAIN_ROUTES } from './modules/main.routes';

/** The first page this user may open. */
function home(): string {
  const auth = inject(AuthGateway);
  // This runs before the guards: a visitor has no permissions yet, only a sign-in to do.
  if (!auth.isAuthenticated()) return '/login';
  return NAV_ITEMS.find(({ item }) => auth.hasAnyPermission([item.permission]))?.item.path ?? 'no-access';
}

// The design-system reference exists in development builds only.
const devPages: Routes = isDevMode()
  ? [
      {
        path: 'design-system',
        loadComponent: () =>
          import('./modules/design-system/pages/design-system/design-system').then(
            (m) => m.DesignSystem,
          ),
      },
    ]
  : [];

export const routes: Routes = [
  ...AUTH_ROUTES,
  {
    path: '',
    loadComponent: () => import('./layout/salon-shell/salon-shell').then((m) => m.SalonShell),
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: home },
      {
        path: 'no-access',
        loadComponent: () => import('@shared/pages/no-access/no-access').then((m) => m.NoAccess),
      },
      ...MAIN_ROUTES,
      ...devPages,
      {
        path: '**',
        loadComponent: () => import('@shared/pages/not-found/not-found').then((m) => m.NotFound),
      },
    ],
  },
];
