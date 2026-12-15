import { Routes } from '@angular/router';
import { authMatch, guestGuard } from './core/guards/auth.guard';

/**
 * Корневые роуты: только редиректы и подключение трёх модулей.
 * Каждый модуль описывает собственные роуты в своём *.routes.ts
 * и подгружается лениво (loadChildren).
 */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'home' },
  {
    path: 'home',
    loadChildren: () => import('./home/home.routes').then(m => m.HOME_ROUTES)
  },
  {
    path: 'auth',
    canActivate: [guestGuard],
    loadChildren: () => import('./auth/auth.routes').then(m => m.AUTH_ROUTES)
  },
  {
    // canMatch: пока пользователь не авторизован, чанк закрытой части даже не скачивается
    path: 'system',
    canMatch: [authMatch],
    loadChildren: () => import('./system/system.routes').then(m => m.SYSTEM_ROUTES)
  },
  { path: '**', redirectTo: 'home' }
];
