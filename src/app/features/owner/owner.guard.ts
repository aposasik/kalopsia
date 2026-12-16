import { inject } from "@angular/core";
import { CanActivateFn, Router } from "@angular/router";

import { AuthGateway } from "../../core/data/auth-gateway";

/**
 * Αφήνει να μπει στο /owner μόνο ο συνδεδεμένος ιδιοκτήτης. Όποιος άλλος πάει στη σύνδεση.
 */
export const ownerGuard: CanActivateFn = async () => {
  // Τα inject ΠΡΙΝ από το await: μετά το await δεν είμαστε πια στο «injection context»
  const auth = inject(AuthGateway);
  const router = inject(Router);
  return (await auth.isOwner()) ? true : router.createUrlTree(["/owner/login"]);
};