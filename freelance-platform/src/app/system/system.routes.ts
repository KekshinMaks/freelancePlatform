import { Routes } from '@angular/router';
import { roleGuard } from '../core/guards/auth.guard';
import { SystemComponent } from './system.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { MyOrdersComponent } from './my-orders/my-orders.component';
import { OrderFormComponent } from './order-form/order-form.component';
import { OrderDetailComponent } from './order-detail/order-detail.component';
import { FindWorkComponent } from './find-work/find-work.component';
import { MyBidsComponent } from './my-bids/my-bids.component';
import { ProfileComponent } from './profile/profile.component';
import { AdminComponent } from './admin/admin.component';

/** Закрытая часть: личный кабинет. Загружается лениво и только после авторизации */
export const SYSTEM_ROUTES: Routes = [
  {
    path: '',
    component: SystemComponent,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', component: DashboardComponent },

      // заказчик
      { path: 'my-orders', component: MyOrdersComponent, canActivate: [roleGuard('customer')] },
      { path: 'orders/new', component: OrderFormComponent, canActivate: [roleGuard('customer')] },
      { path: 'orders/:id/edit', component: OrderFormComponent, canActivate: [roleGuard('customer')] },

      // исполнитель
      { path: 'find', component: FindWorkComponent, canActivate: [roleGuard('freelancer')] },
      { path: 'my-bids', component: MyBidsComponent, canActivate: [roleGuard('freelancer')] },

      // администратор
      { path: 'admin', component: AdminComponent, canActivate: [roleGuard('admin')] },

      // общие
      { path: 'orders/:id', component: OrderDetailComponent },
      { path: 'profile', component: ProfileComponent }
    ]
  }
];
