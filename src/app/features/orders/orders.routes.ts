import { Routes } from '@angular/router';

export const ordersRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/orders-list.page').then(m => m.OrdersListPage)
  },
  {
    path: 'new',
    loadComponent: () => import('./pages/order-create.page').then(m => m.OrderCreatePage)
  },
  {
    path: ':id',
    loadComponent: () => import('./pages/order-detail.page').then(m => m.OrderDetailPage)
  }
];
