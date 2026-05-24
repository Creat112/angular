import { Routes } from '@angular/router';
import { ProductsResolver } from './core/services/resolvers/products.resolver';
import { guestGuard } from './core/guards/guest.guard';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';
import { AdminLayoutComponent } from './features/admin/layouts/admin-layout/admin-layout.component';

export const routes: Routes = [
  { path: '', redirectTo: '/home', pathMatch: 'full' },
  {
    path: 'home',
    loadComponent: () => import('@features/home/home').then((m) => m.Home),
    resolve: { products: ProductsResolver },
  },
  {
    path: 'explore',
    loadComponent: () => import('@features/explore/explore').then((m) => m.Explore),
    resolve: { products: ProductsResolver },
  },
  {
    path: 'cart',
    loadComponent: () => import('@features/cart/cart').then((m) => m.Cart),
    canActivate: [authGuard],
  },
  {
    path: 'login',
    loadComponent: () => import('@features/login/login').then((m) => m.Login),
    canActivate: [guestGuard],
  },
  {
    path: 'register',
    loadComponent: () => import('@features/register/register').then((m) => m.Register),
    canActivate: [guestGuard],
  },
  {
    path: 'product/:id',
    loadComponent: () =>
      import('@features/product-details/product-details').then((m) => m.ProductDetails),
    resolve: { products: ProductsResolver },
  },
  {
    path: 'checkout',
    loadComponent: () => import('@features/checkout/checkout').then((m) => m.Checkout),
    canActivate: [authGuard],
  },
  {
    path: 'thankyou',
    loadComponent: () => import('@features/thankyou/thankyou').then((m) => m.Thankyou),
  },
  {
    path: 'trackorder',
    loadComponent: () => import('@features/trackorder/trackorder').then((m) => m.Trackorder),
  },
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [adminGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/admin/pages/admin-dashboard/admin-dashboard.component').then(
            (m) => m.AdminDashboardComponent,
          ),
      },
      {
        path: 'products',
        loadComponent: () =>
          import('./features/admin/pages/admin-products/admin-products.component').then(
            (m) => m.AdminProductsComponent,
          ),
      },
      {
        path: 'orders',
        loadComponent: () =>
          import('./features/admin/pages/admin-orders/admin-orders.component').then(
            (m) => m.AdminOrdersComponent,
          ),
      },
      {
        path: 'coupons',
        loadComponent: () =>
          import('./features/admin/pages/admin-coupons/admin-coupons.component').then(
            (m) => m.AdminCouponsComponent,
          ),
      },
      {
        path: 'adjustments',
        loadComponent: () =>
          import('./features/admin/pages/admin-adjustments/admin-adjustments.component').then(
            (m) => m.AdminAdjustmentsComponent,
          ),
      },
    ],
  },
];
