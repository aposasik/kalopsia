// @ts-nocheck -- Τρέχει στο Deno (Supabase Edge Function), όχι στο Angular/Node του VS Code
import { createClient, type SupabaseClient } from "jsr:@supabase/supabase-js@2";

/*
 * ═══════════════════════════════════════════════════════════════════════════
 * Ποιος καλεί τη συνάρτηση
 * Οι συναρτήσεις τρέχουν με verify_jwt = false (τα νέα publishable κλειδιά δεν είναι JWT),
 * οπότε κάθε συνάρτηση ελέγχει εδώ ποιος την καλεί, πριν αγγίξει οτιδήποτε.
 * ═══════════════════════════════════════════════════════════════════════════
 */

export enum CallerRoles {
  OWNER = "owner",
}

export type CallerCheckResultType =
  | { isAllowed: true; userId: string | null }
  | { isAllowed: false; response: Response };

/**
 * Φτιάχνει τον admin client του project (το μυστικό κλειδί: περνά πάνω από το RLS).
 */
export const createAdminClient = (): SupabaseClient => {
  return createClient(Deno.env.get("SUPABASE_URL") ?? "", getProjectSecretKeys()[0] ?? "");
};

/**
 * Δίνει τα μυστικά κλειδιά του project. Τα νέα projects δίνουν SUPABASE_SECRET_KEYS (JSON),
 * τα παλιότερα SUPABASE_SERVICE_ROLE_KEY (απλό κείμενο): δουλεύουν και τα δύο.
 */
export const getProjectSecretKeys = (): string[] => {
  const secretKeysJson = Deno.env.get("SUPABASE_SECRET_KEYS");
  const secretKeys: string[] = [];
  if (secretKeysJson) {
    const parsedSecretKeys: Record<string, string> = JSON.parse(secretKeysJson);
    secretKeys.push(parsedSecretKeys["default"], ...Object.values(parsedSecretKeys));
  }
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (serviceRoleKey) {
    secretKeys.push(serviceRoleKey);
  }
  return secretKeys.filter((secretKey) => Boolean(secretKey));
};

/**
 * Επιτρέπει την κλήση μόνο αν έρχεται από τον συνδεδεμένο ιδιοκτήτη του μαγαζιού.
 * Ο ρόλος ιδιοκτήτη ζει στο app_metadata, που μόνο ο server μπορεί να αλλάξει.
 */
export const checkCallerIsOwner = async (request: Request, adminClient: SupabaseClient): Promise<CallerCheckResultType> => {
  const accessToken = (request.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!accessToken) {
    return { isAllowed: false, response: new Response("Sign in first", { status: 401 }) };
  }
  const { data, error } = await adminClient.auth.getUser(accessToken);
  if (error || !data.user) {
    return { isAllowed: false, response: new Response("Sign in first", { status: 401 }) };
  }
  if (data.user.app_metadata?.role !== CallerRoles.OWNER) {
    return { isAllowed: false, response: new Response("Only the owner can do this", { status: 403 }) };
  }
  return { isAllowed: true, userId: data.user.id };
};

/**
 * Επιτρέπει την κλήση μόνο αν έχει ένα από τα μυστικά κλειδιά του project
 * (το ρολόι της βάσης, το pg_cron, το στέλνει από το Vault στην κεφαλίδα «apikey»).
 */
export const checkCallerHasSecretKey = (request: Request): CallerCheckResultType => {
  const sentKey = request.headers.get("apikey") ?? "";
  const isProjectSecretKey = sentKey.length > 0 && getProjectSecretKeys().includes(sentKey);
  if (!isProjectSecretKey) {
    return { isAllowed: false, response: new Response("Not allowed", { status: 403 }) };
  }
  return { isAllowed: true, userId: null };
};
