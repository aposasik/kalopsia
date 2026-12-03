import { Routes } from '@angular/router';
import { ownerGuard } from './features/owner/owner.guard';

export const routes: Routes = [
  {
    path: 'owner/login',
    loadComponent: () =>
      import('./features/owner/login/owner-login.page').then((m) => m.OwnerLoginPage),
  },
  {
    path: 'owner',
    canActivate: [ownerGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/owner/dashboard/owner-dashboard.page').then(
            (m) => m.OwnerDashboardPage,
          ),
      },
      {
        path: 'calendar',
        loadComponent: () =>
          import('./features/owner/calendar/owner-calendar.page').then((m) => m.OwnerCalendarPage),
      },
      {
        path: 'requests',
        loadComponent: () =>
          import('./features/owner/requests/owner-requests.page').then((m) => m.OwnerRequestsPage),
      },
      {
        path: 'clients/:id',
        loadComponent: () =>
          import('./features/owner/clients/client-detail.page').then((m) => m.ClientDetailPage),
      },
    ],
  },
  {
    path: '',
    loadComponent: () =>
      import('./features/client/shell/client-tabs.component').then((m) => m.ClientTabsComponent),
    children: [
      {
        path: 'home',
        loadComponent: () =>
          import('./features/client/booking/booking.page').then((m) => m.BookingPage),
      },
      {
        path: 'request/:serviceId',
        loadComponent: () =>
          import('./features/client/request/request.page').then((m) => m.RequestPage),
      },
      {
        path: 'appointments',
        loadComponent: () =>
          import('./features/client/appointments/appointments.page').then(
            (m) => m.AppointmentsPage,
          ),
      },
      {
        path: 'my-hair',
        loadComponent: () =>
          import('./features/client/my-hair/my-hair.page').then((m) => m.MyHairPage),
      },
      {
        path: 'perks',
        loadComponent: () => import('./features/client/perks/perks.page').then((m) => m.PerksPage),
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./features/client/profile/profile.page').then((m) => m.ProfilePage),
      },
      { path: '', redirectTo: 'home', pathMatch: 'full' },
    ],
  },
];
