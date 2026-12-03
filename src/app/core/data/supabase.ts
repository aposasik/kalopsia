import { InjectionToken, Provider } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

import { environment } from '../../../environments/environment';

/** Ο ένας πελάτης (client) του Supabase για όλη την εφαρμογή. Τον ζητάς με inject(SUPABASE). */
export const SUPABASE = new InjectionToken<SupabaseClient>('SUPABASE');

/**
 * Πού κρατιέται η σύνδεση του ιδιοκτήτη. Το κινητό μπορεί να σβήσει το localStorage μόνο του,
 * το Preferences όχι. Ο client του Supabase δέχεται οτιδήποτε έχει αυτές τις τρεις μεθόδους.
 */
const preferencesStorage = {
  getItem: async (key: string) => (await Preferences.get({ key })).value,
  setItem: async (key: string, value: string) => {
    await Preferences.set({ key, value });
  },
  removeItem: async (key: string) => {
    await Preferences.remove({ key });
  },
};

export function provideSupabase(): Provider {
  return {
    provide: SUPABASE,
    useFactory: () =>
      createClient(environment.supabaseUrl, environment.supabaseKey, {
        auth: { storage: preferencesStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
      }),
  };
}