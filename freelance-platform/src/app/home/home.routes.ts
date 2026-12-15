import { Routes } from '@angular/router';
import { HomeComponent } from './home.component';
import { LandingComponent } from './landing/landing.component';
import { CatalogComponent } from './catalog/catalog.component';
import { PublicOrderComponent } from './public-order/public-order.component';

/** Открытая часть системы: доступна без авторизации */
export const HOME_ROUTES: Routes = [
  {
    path: '',
    component: HomeComponent,
    children: [
      { path: '', pathMatch: 'full', component: LandingComponent },
      { path: 'orders', component: CatalogComponent },
      { path: 'orders/:id', component: PublicOrderComponent }
    ]
  }
];
