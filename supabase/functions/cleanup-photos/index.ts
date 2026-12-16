// @ts-nocheck -- Τρέχει στο Deno (Supabase Edge Function), όχι στο Angular/Node του VS Code
import { checkCallerHasSecretKey, createAdminClient } from "../_shared/auth.ts";

/*
 * ═══════════════════════════════════════════════════════════════════════════
 * Καθαρισμός φωτογραφιών που δεν τις δείχνει πια καμία γραμμή της βάσης
 *   • selfies: ορφανές πάνω από 1 ώρα (αίτημα που δεν στάλθηκε)
 *   • hair-photos: όσες έμειναν μετά από «Σβήσε τα στοιχεία μου»
 * Την καλεί μόνο το ρολόι της βάσης (pg_cron) με το μυστικό κλειδί.
 * ═══════════════════════════════════════════════════════════════════════════
 */

Deno.serve(async (request) => {
  const caller = checkCallerHasSecretKey(request);
  if (!caller.isAllowed) {
    return caller.response;
  }
  const admin = createAdminClient();

  const orphanSelfies = await admin.rpc("orphan_selfies");
  const orphanHairPhotos = await admin.rpc("orphan_hair_photos");
  if (orphanSelfies.error || orphanHairPhotos.error) {
    return new Response((orphanSelfies.error ?? orphanHairPhotos.error).message, { status: 500 });
  }

  const selfiePaths = (orphanSelfies.data ?? []).map((orphanRow: { name: string }) => orphanRow.name);
  const hairPhotoPaths = (orphanHairPhotos.data ?? []).map((orphanRow: { name: string }) => orphanRow.name);
  let deletedCount = 0;

  if (selfiePaths.length > 0) {
    const { error } = await admin.storage.from("selfies").remove(selfiePaths); // έως 1.000
    if (!error) {
      await admin
        .from("requests")
        .update({ photo_path: null, photo_deleted_at: new Date().toISOString() })
        .in("photo_path", selfiePaths);
      deletedCount += selfiePaths.length;
    }
  }
  if (hairPhotoPaths.length > 0) {
    const { error } = await admin.storage.from("hair-photos").remove(hairPhotoPaths);
    if (!error) {
      deletedCount += hairPhotoPaths.length;
    }
  }

  return Response.json({ deleted: deletedCount });
});
