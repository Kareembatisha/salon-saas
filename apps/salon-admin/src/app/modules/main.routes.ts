import { Type } from '@angular/core';
import { Route, Routes } from '@angular/router';
import { permissionGuard } from '@shared/core/guards/auth.guards';
import { unsavedChangesGuard } from '@shared/core/guards/unsaved-changes.guard';
import { NAV_ITEMS } from '../layout/nav.config';
import { PERMISSIONS as P, Permission } from '../shared/auth/permissions';

/** The built pages, by path. A sidebar path without one shows the placeholder. */
const PAGES: Record<string, () => Promise<Type<unknown>>> = {
  branches: () => import('./branches/pages/branches-list/branches-list').then((m) => m.BranchesList),
  services: () => import('./services/pages/services-list/services-list').then((m) => m.ServicesList),
  packages: () => import('./packages/pages/packages-list/packages-list').then((m) => m.PackagesList),
  offers: () => import('./offers/pages/offers-list/offers-list').then((m) => m.OffersList),
  coupons: () => import('./coupons/pages/coupons-list/coupons-list').then((m) => m.CouponsList),
  users: () => import('./users/pages/users-list/users-list').then((m) => m.UsersList),
  roles: () => import('./roles/pages/roles-list/roles-list').then((m) => m.RolesList),
  barbers: () => import('./barbers/pages/barbers-list/barbers-list').then((m) => m.BarbersList),
  bookings: () => import('./bookings/pages/bookings-list/bookings-list').then((m) => m.BookingsList),
  customers: () => import('./customers/pages/customers-list/customers-list').then((m) => m.CustomersList),
  'card-refunds': () => import('./card-refunds/pages/card-refunds-list/card-refunds-list').then((m) => m.CardRefundsList),
  reviews: () => import('./reviews/pages/reviews-list/reviews-list').then((m) => m.ReviewsList),
  overview: () => import('./overview/pages/overview/overview').then((m) => m.Overview),
  reports: () => import('./reports/pages/reports/reports').then((m) => m.Reports),
  settings: () => import('./settings/pages/settings/settings').then((m) => m.Settings),
  support: () => import('@shared/modules/support/pages/support-messages/support-messages').then((m) => m.SupportMessages),
  profile: () => import('@shared/modules/profile/pages/profile/profile').then((m) => m.Profile),
  chairs: () => import('./chairs/pages/chairs-list/chairs-list').then((m) => m.ChairsList),
};

const placeholder = () => import('../shared/pages/placeholder/placeholder').then((m) => m.Placeholder);

/** The header's branch does not change what these show. */
const SALON_WIDE = ['branches', 'users', 'roles', 'support', 'settings', 'profile'];
const salonWide = (path: string) => SALON_WIDE.includes(path.split('/')[0]);

/** What a shared page needs to know about the salon dashboard. */
const PAGE_DATA: Record<string, object> = {
  support: { contact: { link: '/support/contact', labelKey: 'SUPPORT.CONTACT' } },
};

const page = (navId: string, path: string, permission: Permission): Route => ({
  path,
  data: { navId, path, permissions: [permission], salonWide: salonWide(path), ...PAGE_DATA[path] },
  canActivate: [permissionGuard],
  canDeactivate: [unsavedChangesGuard],
  loadComponent: PAGES[path] ?? placeholder,
});

const sidebarPages: Routes = NAV_ITEMS.flatMap(({ item }) =>
  item.tabs ? item.tabs.map((tab) => page(item.id, tab.path, tab.permission ?? item.permission)) : [page(item.id, item.path, item.permission)],
);

/** Open to everyone signed in. */
const profile: Route = { path: 'profile', data: { navId: 'profile', path: 'profile', salonWide: true, showPermissions: true }, canDeactivate: [unsavedChangesGuard], loadComponent: PAGES['profile'] ?? placeholder };

/** Pages reached from a list, not from the sidebar. */
const child = (path: string, permission: Permission, loadComponent: () => Promise<Type<unknown>>): Route => ({
  path,
  data: { permissions: [permission], salonWide: salonWide(path) },
  canActivate: [permissionGuard],
  canDeactivate: [unsavedChangesGuard],
  loadComponent,
});

const branchForm = () => import('./branches/pages/branches-form/branches-form').then((m) => m.BranchesForm);

const serviceForm = () => import('./services/pages/services-form/services-form').then((m) => m.ServicesForm);

const couponForm = () => import('./coupons/pages/coupons-form/coupons-form').then((m) => m.CouponsForm);

const bookingDetails = () => import('./bookings/pages/booking-details/booking-details').then((m) => m.BookingDetails);

const customerDetails = () => import('./customers/pages/customer-details/customer-details').then((m) => m.CustomerDetails);

/** Tells a page which list opened it. */
const from = (list: string, route: Route): Route => ({ ...route, data: { ...route.data, from: list } });

const detailPages: Routes = [
  child('support/contact', P.SupportMessage.View, () => import('./support/pages/support-contact/support-contact').then((m) => m.SupportContact)),
  child('bookings/new', P.Booking.Create, () => import('./bookings/pages/booking-new/booking-new').then((m) => m.BookingNew)),
  child('bookings/:id', P.Booking.View, bookingDetails),
  // The same page, reached from the refunds: the sidebar and the way back stay there.
  from('card-refunds', child('card-refunds/:id', P.Booking.View, bookingDetails)),
  from('reviews', child('reviews/customers/:id', P.Customer.View, customerDetails)),
  from('reviews', child('reviews/:id', P.Booking.View, bookingDetails)),
  child('customers/:id', P.Customer.View, customerDetails),
  from('customers', child('customers/:customerId/bookings/:id', P.Booking.View, bookingDetails)),
  from('reviews', child('reviews/customers/:customerId/bookings/:id', P.Booking.View, bookingDetails)),
  child('barbers/attendance', P.Barber.View, () => import('./barbers/pages/barbers-attendance/barbers-attendance').then((m) => m.BarbersAttendance)),
  child('roles/:id', P.Role.View, () => import('./roles/pages/role-details/role-details').then((m) => m.RoleDetails)),
  child('coupons/new', P.Coupon.Create, couponForm),
  child('coupons/:id', P.Coupon.View, () => import('./coupons/pages/coupon-details/coupon-details').then((m) => m.CouponDetails)),
  child('coupons/:id/edit', P.Coupon.Edit, couponForm),
  child('services/new', P.Service.Create, serviceForm),
  child('services/:id/edit', P.Service.Edit, serviceForm),
  child('branches/new', P.Branch.Create, branchForm),
  child('branches/:id/edit', P.Branch.Edit, branchForm),
  child('branches/:id', P.Branch.View, () => import('./branches/pages/branch-details/branch-details').then((m) => m.BranchDetailsPage)),
];

export const MAIN_ROUTES: Routes = [...detailPages, ...sidebarPages, profile];
