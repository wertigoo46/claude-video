import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { AppState, Platform } from 'react-native';

import type { Database } from '@/types/database';

import { createChunkedStorage } from './chunkedStorage';
import { env, isSupabaseConfigured } from './env';

export class BackendNotConfiguredError extends Error {
  constructor() {
    super('Supabase is not configured. Copy .env.example to .env and add your project URL and anon key.');
    this.name = 'BackendNotConfiguredError';
  }
}

// Native: encrypted Keychain / Keystore. Web (development previews only): localStorage.
const authStorage =
  Platform.OS === 'web'
    ? AsyncStorage
    : createChunkedStorage({
        getItem: (k) => SecureStore.getItemAsync(k),
        setItem: (k, v) => SecureStore.setItemAsync(k, v),
        removeItem: (k) => SecureStore.deleteItemAsync(k),
      });

export type NuvioClient = SupabaseClient<Database>;

let client: NuvioClient | null = null;

/**
 * The shared Supabase client. Throws BackendNotConfiguredError when .env is missing, so
 * screens can show a clear "not configured" state instead of failing later with a vague error.
 */
export function getSupabase(): NuvioClient {
  if (!isSupabaseConfigured()) throw new BackendNotConfiguredError();
  if (!client) {
    client = createClient<Database>(env.supabaseUrl, env.supabaseAnonKey, {
      auth: {
        storage: authStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    });
    // Only refresh tokens while the app is in the foreground.
    if (Platform.OS !== 'web') {
      const c = client;
      AppState.addEventListener('change', (state) => {
        if (state === 'active') void c.auth.startAutoRefresh();
        else void c.auth.stopAutoRefresh();
      });
    }
  }
  return client;
}

export type BackendStatus =
  | { state: 'not_configured' }
  | { state: 'ok'; host: string; latencyMs: number }
  | { state: 'unreachable'; host: string; message: string }
  | { state: 'error'; host: string; httpStatus: number };

/** Calls the project's public auth health endpoint to prove URL and anon key work. */
export async function checkBackend(fetchImpl: typeof fetch = fetch, timeoutMs = 8000): Promise<BackendStatus> {
  if (!isSupabaseConfigured()) return { state: 'not_configured' };
  const host = env.supabaseUrl.replace(/^https?:\/\//, '');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const started = Date.now();
  try {
    const res = await fetchImpl(`${env.supabaseUrl}/auth/v1/health`, {
      headers: { apikey: env.supabaseAnonKey },
      signal: controller.signal,
    });
    if (!res.ok) return { state: 'error', host, httpStatus: res.status };
    return { state: 'ok', host, latencyMs: Date.now() - started };
  } catch (e) {
    const message = controller.signal.aborted ? 'Timed out' : e instanceof Error ? e.message : 'Network error';
    return { state: 'unreachable', host, message };
  } finally {
    clearTimeout(timer);
  }
}
