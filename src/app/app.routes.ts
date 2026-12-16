import { Routes } from "@angular/router";
import { ownerGuard } from "./features/owner/owner.guard";

export const routes: Routes = [
  {
    path: "owner/login",
    data: { preload: false },
    loadComponent: () =>
      import("./features/owner/login/owner-login.page").then((loadedFile) => loadedFile.OwnerLoginPage),
  },
  {
    path: "owner",
    canActivate: [ownerGuard],
    data: { preload: false },
    loadChildren: () => import("./features/owner/owner.routes").then((loadedFile) => loadedFile.OWNER_ROUTES),
  },
  {
    path: "",
    loadComponent: () =>
      import("./features/client/shell/client-tabs.component").then((loadedFile) => loadedFile.ClientTabsComponent),
    children: [
      {
        path: "home",
        loadComponent: () => import("./features/client/home/home.page").then((loadedFile) => loadedFile.HomePage),
      },
      {
        path: "booking",
        loadComponent: () =>
          import("./features/client/booking/booking.page").then((loadedFile) => loadedFile.BookingPage),
      },
      {
        path: "request/:serviceId",
        loadComponent: () =>
          import("./features/client/request/request.page").then((loadedFile) => loadedFile.RequestPage),
      },
      {
        path: "payment-return/:id",
        loadComponent: () =>
          import("./features/client/booking/payment-return.page").then((loadedFile) => loadedFile.PaymentReturnPage),
      },
      {
        path: "appointments",
        loadComponent: () =>
          import("./features/client/appointments/appointments.page").then(
            (loadedFile) => loadedFile.AppointmentsPage,
          ),
      },
      {
        path: "my-hair",
        loadComponent: () =>
          import("./features/client/my-hair/my-hair.page").then((loadedFile) => loadedFile.MyHairPage),
      },
      {
        path: "perks",
        loadComponent: () => import("./features/client/perks/perks.page").then((loadedFile) => loadedFile.PerksPage),
      },
      {
        path: "profile",
        loadComponent: () =>
          import("./features/client/profile/profile.page").then((loadedFile) => loadedFile.ProfilePage),
      },
      { path: "", redirectTo: "home", pathMatch: "full" },
    ],
  },
];
