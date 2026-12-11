/**
 * Supabase keeps the signed-in session (access + refresh token) in a storage adapter.
 * On iOS/Android we want it in the encrypted Keychain / Keystore (expo-secure-store), but
 * SecureStore values should stay under ~2 KB and a session can be larger. This adapter splits
 * a value across several keys: `<key>.n` holds the chunk count, `<key>.0..n-1` the parts.
 */
export type KeyValueBackend = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
};

export const CHUNK_SIZE = 1800;

export function createChunkedStorage(backend: KeyValueBackend, chunkSize = CHUNK_SIZE) {
  const countKey = (key: string) => `${key}.n`;
  const partKey = (key: string, i: number) => `${key}.${i}`;

  async function removeItem(key: string): Promise<void> {
    const raw = await backend.getItem(countKey(key));
    const count = raw ? Number.parseInt(raw, 10) : 0;
    await Promise.all(Array.from({ length: Number.isFinite(count) ? count : 0 }, (_, i) => backend.removeItem(partKey(key, i))));
    await backend.removeItem(countKey(key));
  }

  async function getItem(key: string): Promise<string | null> {
    const raw = await backend.getItem(countKey(key));
    if (!raw) return null;
    const count = Number.parseInt(raw, 10);
    if (!Number.isFinite(count) || count < 0) return null;
    const parts = await Promise.all(Array.from({ length: count }, (_, i) => backend.getItem(partKey(key, i))));
    // A missing part means a write was interrupted: treat the session as absent, not corrupt.
    if (parts.some((p) => p === null)) return null;
    return parts.join('');
  }

  async function setItem(key: string, value: string): Promise<void> {
    await removeItem(key);
    const chunks: string[] = [];
    for (let i = 0; i < value.length; i += chunkSize) chunks.push(value.slice(i, i + chunkSize));
    if (chunks.length === 0) chunks.push('');
    await Promise.all(chunks.map((c, i) => backend.setItem(partKey(key, i), c)));
    // Written last, so a reader never sees a count whose parts aren't all there.
    await backend.setItem(countKey(key), String(chunks.length));
  }

  return { getItem, setItem, removeItem };
}
