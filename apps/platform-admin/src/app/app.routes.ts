import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { AuthGateway } from '@shared/core/auth/auth-gateway';
import { authGuard } from '@shared/core/guards/auth.guards';
import { AUTH_ROUTES } from '@shared/modules/auth/auth.routes';
import { MAIN_ROUTES } from './modules/main.routes';

export const routes: Routes = [
  ...AUTH_ROUTES,
  {
    path: '',
    loadComponent: () => import('./layout/platform-shell/platform-shell').then((m) => m.PlatformShell),
    canActivate: [authGuard],
    children: [
      // This runs before the guards: a visitor only has a sign-in to do.
      { path: '', pathMatch: 'full', redirectTo: () => (inject(AuthGateway).isAuthenticated() ? 'overview' : '/login') },
      ...MAIN_ROUTES,
      { path: '**', loadComponent: () => import('@shared/pages/not-found/not-found').then((m) => m.NotFound) },
    ],
  },
];
