import * as shell from '@shared/layout/shell';
import { PERMISSIONS as P, Permission } from '../shared/auth/permissions';

/** Every salon page asks for a permission. */
export interface NavTab extends shell.NavTab {
  permission?: Permission;
}

export interface NavItem extends shell.NavItem {
  permission: Permission;
  tabs?: NavTab[];
}

export interface NavSection extends shell.NavSection {
  items: NavItem[];
}

const item = (
  id: string,
  icon: string,
  key: string,
  permission: Permission,
  tabs?: NavTab[],
): NavItem => ({ id, path: id, icon: `pi ${icon}`, labelKey: `NAV.${key}`, permission, tabs });

export const NAV_SECTIONS: NavSection[] = [
  { id: 'home', items: [item('overview', 'pi-th-large', 'OVERVIEW', P.Overview.View)] },
  {
    id: 'bookings',
    labelKey: 'NAV.SECTION_BOOKINGS',
    icon: 'pi pi-calendar',
    items: [
      item('bookings', 'pi-calendar', 'BOOKINGS', P.Booking.View),
      item('card-refunds', 'pi-sync', 'CARD_REFUNDS', P.Booking.View),
      item('reviews', 'pi-star', 'REVIEWS', P.Review.View),
      item('customers', 'pi-users', 'CUSTOMERS', P.Customer.View),
    ],
  },
  {
    id: 'salon',
    labelKey: 'NAV.SECTION_SALON',
    icon: 'pi pi-building',
    items: [
      item('branches', 'pi-building', 'BRANCHES', P.Branch.View),
      item('barbers', 'pi-id-card', 'BARBERS', P.Barber.View, [
        { path: 'barbers', labelKey: 'NAV.BARBERS' },
        { path: 'barbers/attendance', labelKey: 'NAV.ATTENDANCE' },
      ]),
      item('chairs', 'sp-icon-chair', 'CHAIRS', P.Chair.View),
      item('services', 'pi-list', 'SERVICES', P.Service.View),
      item('packages', 'pi-box', 'PACKAGES', P.Package.View),
      item('offers', 'pi-percentage', 'OFFERS', P.Offer.View),
      item('coupons', 'pi-ticket', 'COUPONS', P.Coupon.View),
    ],
  },
  {
    id: 'manage',
    labelKey: 'NAV.SECTION_MANAGE',
    icon: 'pi pi-cog',
    items: [
      item('users', 'pi-user', 'USERS', P.User.View),
      item('roles', 'pi-shield', 'ROLES', P.Role.View),
      item('reports', 'pi-chart-bar', 'REPORTS', P.Report.View),
      item('support', 'pi-inbox', 'SUPPORT', P.SupportMessage.View),
      item('settings', 'pi-cog', 'SETTINGS', P.Setting.View),
    ],
  },
];

export const NAV_ITEMS = NAV_SECTIONS.flatMap((section) =>
  section.items.map((navItem) => ({ section, item: navItem })),
);

export const SALON_NAV: shell.ShellNav = {
  sections: NAV_SECTIONS,
  openByDefault: ['bookings'],
};
