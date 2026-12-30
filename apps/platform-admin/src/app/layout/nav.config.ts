import { ShellNav } from '@shared/layout/shell';

/** The platform has one kind of user, so nothing here needs a permission. */
export const PLATFORM_NAV: ShellNav = {
  captionKey: 'SHELL.CAPTION',
  sidebarAccount: true,
  sections: [
    {
      id: 'main',
      items: [
        { id: 'overview', path: 'overview', labelKey: 'NAV.OVERVIEW', icon: 'pi pi-th-large' },
        { id: 'salons', path: 'salons', labelKey: 'NAV.SALONS', icon: 'pi pi-building' },
        { id: 'plans', path: 'plans', labelKey: 'NAV.PLANS', icon: 'pi pi-box' },
        { id: 'invoices', path: 'invoices', labelKey: 'NAV.INVOICES', icon: 'pi pi-list' },
        { id: 'support', path: 'support', labelKey: 'NAV.SUPPORT', icon: 'pi pi-inbox' },
      ],
    },
  ],
};
