import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && anonKey);

if (!isSupabaseConfigured) {
  // Don't let a missing .env crash pages that don't even need Supabase (like the
  // homepage carousel) — warn loudly instead, and use a harmless placeholder URL
  // so createClient() doesn't throw. Any actual query will just fail gracefully
  // and the calling hook will surface that as a loading/error state.
  // eslint-disable-next-line no-console
  console.warn(
    '[supabase] VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are missing. ' +
      'Copy .env.example to .env.local and fill in your Supabase project details. ' +
      'Achievements, site text, and the admin login will not work until then.'
  );
}

export const supabase = createClient(
  url || 'https://placeholder.supabase.co',
  anonKey || 'placeholder-anon-key'
);
