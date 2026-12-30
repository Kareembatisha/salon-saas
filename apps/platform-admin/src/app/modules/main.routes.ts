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
  page('salons', 'salons', () => import('./salons/pages/salons-list/salons-list').then((m) => m.SalonsList)),
  page('salons', 'salons/:id', () => import('./salons/pages/salon-details/salon-details').then((m) => m.SalonDetailsPage)),
  page('plans', 'plans', () => import('./plans/pages/plans-list/plans-list').then((m) => m.PlansList)),
  page('invoices', 'invoices', () => import('./invoices/pages/invoices-list/invoices-list').then((m) => m.InvoicesList)),
  page('support', 'support', () => import('@shared/modules/support/pages/support-messages/support-messages').then((m) => m.SupportMessages)),
  page('profile', 'profile', () => import('@shared/modules/profile/pages/profile/profile').then((m) => m.Profile)),
];
