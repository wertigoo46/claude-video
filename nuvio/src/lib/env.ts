/**
 * Public configuration. Expo inlines EXPO_PUBLIC_* variables at build time, and only when they
 * are read as `process.env.EXPO_PUBLIC_NAME` (no destructuring).
 *
 * Everything here ships inside the app and is visible to anyone, so it may only contain public
 * values: the Supabase URL and the anon key. Secrets (AI keys, service role key) live in
 * Supabase Edge Function secrets, never here.
 */
export const env = {
  supabaseUrl: (process.env.EXPO_PUBLIC_SUPABASE_URL ?? '').trim().replace(/\/+$/, ''),
  supabaseAnonKey: (process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '').trim(),
};

const PLACEHOLDER = /your-project-ref|your-anon-public-key/;

export function isSupabaseConfigured(config: { supabaseUrl: string; supabaseAnonKey: string } = env): boolean {
  return (
    /^https?:\/\/[^\s]+$/.test(config.supabaseUrl) &&
    config.supabaseAnonKey.length > 20 &&
    !PLACEHOLDER.test(config.supabaseUrl) &&
    !PLACEHOLDER.test(config.supabaseAnonKey)
  );
}
