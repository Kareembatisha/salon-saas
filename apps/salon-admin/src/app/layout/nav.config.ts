export interface NavTab {
  /** Route path, without the leading slash. */
  path: string;
  labelKey: string;
}

export interface NavItem {
  id: string;
  path: string;
  labelKey: string;
  icon: string;
  permission: string;
  /** Sub-pages, shown as tabs inside the page and not as sidebar entries. */
  tabs?: NavTab[];
}

export interface NavSection {
  id: string;
  labelKey?: string;
  items: NavItem[];
}

const item = (
  id: string,
  icon: string,
  key: string,
  permission: string,
  tabs?: NavTab[],
): NavItem => ({ id, path: id, icon: `pi ${icon}`, labelKey: `NAV.${key}`, permission, tabs });

export const NAV_SECTIONS: NavSection[] = [
  { id: 'home', items: [item('overview', 'pi-th-large', 'OVERVIEW', 'overview.view')] },
  {
    id: 'bookings',
    labelKey: 'NAV.SECTION_BOOKINGS',
    items: [
      item('bookings', 'pi-calendar', 'BOOKINGS', 'booking.view'),
      item('card-refunds', 'pi-sync', 'CARD_REFUNDS', 'booking.view'),
      item('reviews', 'pi-star', 'REVIEWS', 'review.view'),
      item('customers', 'pi-users', 'CUSTOMERS', 'customer.view'),
    ],
  },
  {
    id: 'salon',
    labelKey: 'NAV.SECTION_SALON',
    items: [
      item('branches', 'pi-building', 'BRANCHES', 'branch.view', [
        { path: 'branches', labelKey: 'NAV.BRANCHES' },
        { path: 'branches/chairs', labelKey: 'NAV.CHAIRS' },
      ]),
      item('barbers', 'pi-id-card', 'BARBERS', 'barber.view', [
        { path: 'barbers', labelKey: 'NAV.BARBERS' },
        { path: 'barbers/attendance', labelKey: 'NAV.ATTENDANCE' },
      ]),
      item('services', 'pi-list', 'SERVICES', 'service.view'),
      item('packages', 'pi-box', 'PACKAGES', 'package.view'),
      item('offers', 'pi-percentage', 'OFFERS', 'offer.view', [
        { path: 'offers', labelKey: 'NAV.OFFERS' },
        { path: 'offers/coupons', labelKey: 'NAV.COUPONS' },
      ]),
    ],
  },
  {
    id: 'manage',
    labelKey: 'NAV.SECTION_MANAGE',
    items: [
      item('users', 'pi-user', 'USERS', 'user.view'),
      item('roles', 'pi-shield', 'ROLES', 'role.view'),
      item('reports', 'pi-chart-bar', 'REPORTS', 'report.view'),
      item('support', 'pi-inbox', 'SUPPORT', 'support.view'),
      item('settings', 'pi-cog', 'SETTINGS', 'setting.view'),
    ],
  },
];

export const NAV_ITEMS = NAV_SECTIONS.flatMap((section) =>
  section.items.map((navItem) => ({ section, item: navItem })),
);
