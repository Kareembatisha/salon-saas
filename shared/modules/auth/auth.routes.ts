import { Routes } from '@angular/router';
import { guestGuard } from '@shared/core/guards/auth.guards';

export const AUTH_ROUTES: Routes = [
  { path: 'login', loadComponent: () => import('./pages/login/login').then((m) => m.Login) },
  { path: 'forgot-password', loadComponent: () => import('./pages/forgot-password/forgot-password').then((m) => m.ForgotPassword) },
  { path: 'verify-code', loadComponent: () => import('./pages/verify-code/verify-code').then((m) => m.VerifyCode) },
  { path: 'new-password', loadComponent: () => import('./pages/new-password/new-password').then((m) => m.NewPassword) },
  { path: 'password-updated', loadComponent: () => import('./pages/password-updated/password-updated').then((m) => m.PasswordUpdated) },
].map((route) => ({ ...route, canActivate: [guestGuard] }));
