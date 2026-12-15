import { inject } from '@angular/core';
import { CanActivateFn, CanMatchFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { Role } from '../models';

/** Закрытая часть: без авторизации отправляем на вход и запоминаем, куда шёл пользователь */
export const authMatch: CanMatchFn = (_route, segments) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.isLoggedIn()) {
    return true;
  }
  const returnUrl = '/' + segments.map(s => s.path).join('/');
  return router.createUrlTree(['/auth/login'], { queryParams: { returnUrl } });
};

/** Страницы входа/регистрации не нужны уже авторизованному пользователю */
export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.isLoggedIn() ? router.createUrlTree(['/system']) : true;
};

/** Доступ к разделу только для определённой роли */
export const roleGuard = (role: Role): CanActivateFn => () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.user()?.role === role ? true : router.createUrlTree(['/system/dashboard']);
};
