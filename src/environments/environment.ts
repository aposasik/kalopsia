// Αυτό το αρχείο αντικαθίσταται στο build μέσω του `fileReplacements`.
// Το `ng build` βάζει το `environment.prod.ts` στη θέση του `environment.ts`.
// Η λίστα των αντικαταστάσεων είναι στο `angular.json`.

export const environment = {
  production: false,
  supabaseUrl: "",
  supabaseKey: "",
};

/*
 * Για πιο εύκολο debugging στην ανάπτυξη, μπορείς να κάνεις import το παρακάτω αρχείο
 * ώστε να κρύβονται από τα σφάλματα γραμμές του zone όπως `zone.run`, `zoneDelegate.invokeTask`.
 *
 * Στην παραγωγή αυτό το import μένει σε σχόλιο, γιατί επιβαρύνει
 * την ταχύτητα όταν πεταχτεί σφάλμα.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
