import { ShellNav } from '@shared/layout/shell';

/** The platform has one kind of user, so no entry is hidden by a permission. */
export const PLATFORM_NAV: ShellNav = {
  captionKey: 'SHELL.CAPTION',
  sidebarAccount: true,
  sections: [
    {
      id: 'main',
      items: [
        { id: 'overview', path: 'overview', labelKey: 'NAV.OVERVIEW', icon: 'pi pi-th-large' },
        { id: 'requests', path: 'requests', labelKey: 'NAV.REQUESTS', icon: 'pi pi-user-plus' },
        { id: 'salons', path: 'salons', labelKey: 'NAV.SALONS', icon: 'pi pi-building' },
        { id: 'support', path: 'support', labelKey: 'NAV.SUPPORT', icon: 'pi pi-inbox' },
      ],
    },
  ],
};
