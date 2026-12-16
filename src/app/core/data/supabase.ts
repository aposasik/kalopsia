import { InjectionToken, Provider } from "@angular/core";
import { Preferences } from "@capacitor/preferences";
import { createClient, SupabaseClient } from "@supabase/supabase-js";

import { environment } from "../../../environments/environment";

/**
 * Ο ένας client του Supabase για όλη την εφαρμογή. Τον ζητάς με inject(SUPABASE).
 */
export const SUPABASE = new InjectionToken<SupabaseClient>("SUPABASE");

/**
 * Πού κρατιέται η σύνδεση. Το κινητό μπορεί να σβήσει το localStorage μόνο του,
 * το Preferences όχι. Ο client του Supabase δέχεται οτιδήποτε έχει αυτές τις τρεις μεθόδους.
 */
const preferencesStorage = {
  getItem: async (key: string): Promise<string | null> => (await Preferences.get({ key })).value,
  setItem: async (key: string, value: string): Promise<void> => {
    await Preferences.set({ key, value });
  },
  removeItem: async (key: string): Promise<void> => {
    await Preferences.remove({ key });
  },
};

/**
 * Δίνει τον client του Supabase, με τη σύνδεση να κρατιέται στο Preferences.
 */
export function provideSupabase(): Provider {
  return {
    provide: SUPABASE,
    useFactory: () =>
      createClient(environment.supabaseUrl, environment.supabaseKey, {
        auth: { storage: preferencesStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
      }),
  };
}