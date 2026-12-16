import { Routes } from "@angular/router";

/**
 * Οι σελίδες του ιδιοκτήτη. Είναι σε δικό τους αρχείο ώστε να φορτώνονται μόνο όταν μπει ο ιδιοκτήτης:
 * ο πελάτης δεν τις κατεβάζει ποτέ (βλ. ClientPagesPreloading).
 */
export const OWNER_ROUTES: Routes = [
  {
    path: "",
    loadComponent: () =>
      import("./dashboard/owner-dashboard.page").then(
        (loadedFile) => loadedFile.OwnerDashboardPage,
      ),
  },
  {
    path: "calendar",
    loadComponent: () =>
      import("./calendar/owner-calendar.page").then((loadedFile) => loadedFile.OwnerCalendarPage),
  },
  {
    path: "requests",
    loadComponent: () =>
      import("./requests/owner-requests.page").then((loadedFile) => loadedFile.OwnerRequestsPage),
  },
  {
    path: "settings",
    loadComponent: () =>
      import("./settings/salon-settings.page").then((loadedFile) => loadedFile.SalonSettingsPage),
  },
  {
    path: "clients",
    loadComponent: () =>
      import("./clients/clients-list.page").then((loadedFile) => loadedFile.ClientsListPage),
  },
  {
    path: "clients/:id",
    loadComponent: () =>
      import("./clients/client-detail.page").then((loadedFile) => loadedFile.ClientDetailPage),
  },
];
