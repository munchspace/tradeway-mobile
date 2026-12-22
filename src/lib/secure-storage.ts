import * as SecureStore from 'expo-secure-store';

/**
 * Supabase session storage backed by the iOS Keychain / Android Keystore.
 * SecureStore values are limited to ~2 KB, so long values are split into chunks.
 */
const CHUNK = 1800;
const countKey = (key: string) => `${key}.n`;
const chunkKey = (key: string, i: number) => `${key}.${i}`;
const opts: SecureStore.SecureStoreOptions = { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY };

async function removeItem(key: string) {
  const n = Number((await SecureStore.getItemAsync(countKey(key), opts)) ?? 0);
  for (let i = 0; i < n; i++) await SecureStore.deleteItemAsync(chunkKey(key, i), opts);
  await SecureStore.deleteItemAsync(countKey(key), opts);
}

export const secureStorage = {
  async getItem(key: string): Promise<string | null> {
    const raw = await SecureStore.getItemAsync(countKey(key), opts);
    if (raw == null) return null;
    const parts: string[] = [];
    for (let i = 0; i < Number(raw); i++) {
      const part = await SecureStore.getItemAsync(chunkKey(key, i), opts);
      if (part == null) return null;
      parts.push(part);
    }
    return parts.join('');
  },
  async setItem(key: string, value: string): Promise<void> {
    await removeItem(key);
    const n = Math.ceil(value.length / CHUNK) || 1;
    for (let i = 0; i < n; i++) await SecureStore.setItemAsync(chunkKey(key, i), value.slice(i * CHUNK, (i + 1) * CHUNK), opts);
    await SecureStore.setItemAsync(countKey(key), String(n), opts);
  },
  removeItem,
};

export const prefs = {
  get: (k: string) => SecureStore.getItemAsync(`tw.pref.${k}`, opts),
  set: (k: string, v: string) => SecureStore.setItemAsync(`tw.pref.${k}`, v, opts),
};
