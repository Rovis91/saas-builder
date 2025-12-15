import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { ExtendedDatabase } from '@/types/generated-types.extended';

/**
 * Supabase client singleton configured from Vite env vars.
 *
 * Template-friendly behaviour:
 * - If env vars are missing, we create a "dummy" client pointed at an example URL
 *   so the app can still boot without secrets.
 * - Any real network calls will simply fail until you provide valid credentials.
 *
 * Keep this as the single source of Supabase client creation.
 * To extend, adjust the client options here rather than creating new clients.
 */
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

let client: SupabaseClient<ExtendedDatabase>;

if (supabaseUrl && supabaseAnonKey) {
  // Normal mode: real Supabase project configured via env vars.
  client = createClient<ExtendedDatabase>(supabaseUrl, supabaseAnonKey);
} else {
  // Template / demo mode: no credentials provided.
  // We still create a client so imports don't crash, but log a clear warning.
  console.warn(
    '[supabase] VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY is missing. ' +
      'The app will run, but any Supabase calls will fail until you configure credentials. ' +
      'Copy `.env.example` to `.env.local` and fill in your project details.',
  );

  client = createClient<ExtendedDatabase>(
    'https://example-project.supabase.co',
    'public-anon-key',
  );
}

// Single shared Supabase client instance for the entire app.
export const supabase = client;
