import { Routes } from '@angular/router';
import { BRAND } from '@shared/brand/brand';
import { wipeGuard } from './core/page-wipe';
import { Home } from './modules/home/pages/home';

export const routes: Routes = [
  { path: '', component: Home, title: `${BRAND.name.ar} | نظام إدارة محلات الحلاقة`, canActivate: [wipeGuard] },
  {
    path: 'register',
    title: `سجّل محلك | ${BRAND.name.ar}`,
    canActivate: [wipeGuard],
    loadComponent: () => import('./modules/signup/pages/register/register').then((m) => m.Register),
  },
  { path: '**', redirectTo: '' },
];
