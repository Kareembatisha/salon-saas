import { inject, isDevMode } from '@angular/core';
import { CanActivateFn, Route, Router, Routes } from '@angular/router';
import { NAV_ITEMS } from './layout/nav.config';
import { SessionStore } from './shared/session/session.store';

const signedIn: CanActivateFn = () =>
  !!inject(SessionStore).session() || inject(Router).parseUrl('/login');

const placeholder = (navId: string, path: string): Route => ({
  path,
  data: { navId, path },
  loadComponent: () => import('./shared/pages/placeholder/placeholder').then((m) => m.Placeholder),
});

const pages: Routes = NAV_ITEMS.flatMap(({ item }) =>
  (item.tabs ?? [item]).map(({ path }) => placeholder(item.id, path)),
);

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
  {
    path: 'login',
    loadComponent: () => import('./modules/auth/pages/login/login').then((m) => m.Login),
  },
  {
    path: '',
    loadComponent: () => import('./layout/main-layout/main-layout').then((m) => m.MainLayout),
    canActivate: [signedIn],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'overview' },
      ...pages,
      placeholder('profile', 'profile'),
      ...devPages,
    ],
  },
  { path: '**', redirectTo: '' },
];
