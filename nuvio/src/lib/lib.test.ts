import { createChunkedStorage, type KeyValueBackend } from './chunkedStorage';
import { isSupabaseConfigured } from './env';
import { formatDecimal, formatInt, greetingFor } from './format';

function memoryBackend() {
  const map = new Map<string, string>();
  const backend: KeyValueBackend = {
    getItem: async (k) => map.get(k) ?? null,
    setItem: async (k, v) => void map.set(k, v),
    removeItem: async (k) => void map.delete(k),
  };
  return { map, backend };
}

describe('createChunkedStorage', () => {
  it('round-trips a value larger than one chunk', async () => {
    const { map, backend } = memoryBackend();
    const store = createChunkedStorage(backend, 10);
    const value = JSON.stringify({ access_token: 'x'.repeat(45), refresh_token: 'y' });
    await store.setItem('session', value);
    expect(await store.getItem('session')).toBe(value);
    expect(map.get('session.n')).toBe(String(Math.ceil(value.length / 10)));
    for (const v of map.values()) expect(v.length).toBeLessThanOrEqual(10);
  });

  it('removes stale chunks when a shorter value replaces a longer one', async () => {
    const { map, backend } = memoryBackend();
    const store = createChunkedStorage(backend, 4);
    await store.setItem('k', 'abcdefghijkl');
    await store.setItem('k', 'ab');
    expect(await store.getItem('k')).toBe('ab');
    expect([...map.keys()].sort()).toEqual(['k.0', 'k.n']);
  });

  it('returns null for missing keys and after removal', async () => {
    const { map, backend } = memoryBackend();
    const store = createChunkedStorage(backend, 4);
    expect(await store.getItem('nothing')).toBeNull();
    await store.setItem('k', 'abcdefgh');
    await store.removeItem('k');
    expect(await store.getItem('k')).toBeNull();
    expect(map.size).toBe(0);
  });

  it('treats a half-written value as absent', async () => {
    const { map, backend } = memoryBackend();
    const store = createChunkedStorage(backend, 4);
    await store.setItem('k', 'abcdefgh');
    map.delete('k.1');
    expect(await store.getItem('k')).toBeNull();
  });

  it('stores an empty string', async () => {
    const { backend } = memoryBackend();
    const store = createChunkedStorage(backend);
    await store.setItem('k', '');
    expect(await store.getItem('k')).toBe('');
  });
});

describe('isSupabaseConfigured', () => {
  const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.example';
  it('accepts a real-looking URL and key', () => {
    expect(isSupabaseConfigured({ supabaseUrl: 'https://abcd.supabase.co', supabaseAnonKey: key })).toBe(true);
  });
  it('rejects empty values and the .env.example placeholders', () => {
    expect(isSupabaseConfigured({ supabaseUrl: '', supabaseAnonKey: '' })).toBe(false);
    expect(isSupabaseConfigured({ supabaseUrl: 'https://your-project-ref.supabase.co', supabaseAnonKey: key })).toBe(false);
    expect(isSupabaseConfigured({ supabaseUrl: 'https://abcd.supabase.co', supabaseAnonKey: 'your-anon-public-key' })).toBe(false);
    expect(isSupabaseConfigured({ supabaseUrl: 'abcd.supabase.co', supabaseAnonKey: key })).toBe(false);
  });
});

describe('format helpers', () => {
  it('greets by time of day', () => {
    expect(greetingFor(new Date(2026, 0, 1, 7))).toBe('Good morning');
    expect(greetingFor(new Date(2026, 0, 1, 13))).toBe('Good afternoon');
    expect(greetingFor(new Date(2026, 0, 1, 21))).toBe('Good evening');
    expect(greetingFor(new Date(2026, 0, 1, 2))).toBe('Good evening');
  });
  it('formats integers with grouping', () => {
    expect(formatInt(2450.4)).toBe('2,450');
  });
  it('formats one decimal without a trailing .0', () => {
    expect(formatDecimal(72.5)).toBe('72.5');
    expect(formatDecimal(72)).toBe('72');
    expect(formatDecimal(72.04)).toBe('72');
  });
});
