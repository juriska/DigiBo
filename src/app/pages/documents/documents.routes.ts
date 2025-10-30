import { Routes } from '@angular/router';

// Documents components
import { FreeFormOrdersComponent } from './free-form-orders/free-form-orders.component';

export const DocumentsRoutes: Routes = [
  {
    path: '',
    children: [
      {
        path: 'free-form-orders',
        component: FreeFormOrdersComponent,
        data: {
          title: 'Free Form Orders',
          breadcrumb: 'Free Form Orders'
        },
      },
      {
        path: '',
        redirectTo: 'free-form-orders',
        pathMatch: 'full'
      }
    ],
  },
];
