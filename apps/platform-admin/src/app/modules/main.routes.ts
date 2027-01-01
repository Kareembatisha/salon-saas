import { Type } from '@angular/core';
import { Route, Routes } from '@angular/router';
import { unsavedChangesGuard } from '@shared/core/guards/unsaved-changes.guard';

/** Every page sits behind the shell's sign-in guard; `navId` marks its sidebar entry. */
const page = (navId: string, path: string, loadComponent: () => Promise<Type<unknown>>): Route => ({
  path,
  data: { navId, path },
  canDeactivate: [unsavedChangesGuard],
  loadComponent,
});

export const MAIN_ROUTES: Routes = [
  page('overview', 'overview', () => import('./overview/pages/overview/overview').then((m) => m.Overview)),
  page('requests', 'requests', () => import('./requests/pages/requests-list/requests-list').then((m) => m.RequestsList)),
  page('salons', 'salons', () => import('./salons/pages/salons-list/salons-list').then((m) => m.SalonsList)),
  // Before `salons/:id`, which would take «new» for an id.
  page('salons', 'salons/new', () => import('./salons/pages/salon-form/salon-form').then((m) => m.SalonForm)),
  page('salons', 'salons/:id', () => import('./salons/pages/salon-details/salon-details').then((m) => m.SalonDetailsPage)),
  page('salons', 'salons/:id/edit', () => import('./salons/pages/salon-form/salon-form').then((m) => m.SalonForm)),
  page('support', 'support', () => import('@shared/modules/support/pages/support-messages/support-messages').then((m) => m.SupportMessages)),
  page('profile', 'profile', () => import('@shared/modules/profile/pages/profile/profile').then((m) => m.Profile)),
];
