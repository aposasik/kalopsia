// @ts-nocheck -- Τρέχει στο Deno (Supabase Edge Function), όχι στο Angular/Node του VS Code

/*
 * Η εφαρμογή καλεί κάποιες συναρτήσεις κατευθείαν από τον browser / το κινητό.
 * Ο browser στέλνει πρώτα ένα αίτημα OPTIONS και μπλοκάρει την κλήση αν η απάντηση
 * δεν έχει αυτές τις κεφαλίδες (CORS).
 */

/**
 * Ποιοι μπορούν να καλούν τις συναρτήσεις από browser. Όχι «*»: τότε θα μπορούσε κάθε site.
 * - capacitor://localhost: η εφαρμογή στο iPhone · https://localhost: η εφαρμογή στο Android
 * - localhost:4200 / :8100: το ng serve / ionic serve στον υπολογιστή
 * Το domain του site (όταν το πάρουμε) μπαίνει στο secret ALLOWED_ORIGINS, χωρισμένα με κόμμα.
 */
const APP_ORIGINS = ["capacitor://localhost", "https://localhost", "http://localhost:4200", "http://localhost:8100"];
const allowedOrigins = (): string[] => [
  ...APP_ORIGINS,
  ...(Deno.env.get("ALLOWED_ORIGINS") ?? "").split(",").map((origin) => origin.trim()).filter(Boolean),
];

/**
 * Οι κεφαλίδες CORS για αυτό το αίτημα: απαντά με το origin του μόνο αν είναι στη λίστα.
 * @param request Το αίτημα που ήρθε
 */
export const corsHeadersFor = (request: Request): Record<string, string> => {
  const origin = request.headers.get("origin") ?? "";
  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    Vary: "Origin",
  };
  if (allowedOrigins().includes(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
};

/**
 * Τυλίγει τον χειριστή μιας συνάρτησης: απαντά στο OPTIONS και βάζει τις κεφαλίδες CORS σε κάθε απάντηση.
 */
export const withCors = (handler: (request: Request) => Promise<Response>) => {
  return async (request: Request): Promise<Response> => {
    const corsHeaders = corsHeadersFor(request);
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }
    const response = await handler(request);
    for (const [headerName, headerValue] of Object.entries(corsHeaders)) {
      response.headers.set(headerName, headerValue);
    }
    return response;
  };
};
