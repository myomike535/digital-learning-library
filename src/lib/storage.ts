/** Namespaced, versioned localStorage keys. Bump the version when the shape changes. */
export const STORAGE_KEYS = {
  favorites: 'mll:favorites:v1',
  prefs: 'mll:prefs:v1',
  courseProgress: 'mll:progress:v1',
} as const;

/**
 * Read JSON from localStorage. Returns `fallback` when storage is unavailable,
 * the key is missing, the JSON is corrupt, or `isValid` rejects the value.
 */
export function readJson<T>(key: string, fallback: T, isValid?: (value: unknown) => value is T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (isValid && !isValid(parsed)) return fallback;
    return parsed as T;
  } catch {
    return fallback;
  }
}

/** Write JSON to localStorage. Returns `false` if storage is full or blocked. */
export function writeJson(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
