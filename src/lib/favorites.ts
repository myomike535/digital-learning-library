import { readJson, STORAGE_KEYS, writeJson } from './storage';

/**
 * Tiny external store for favorite book ids, persisted in localStorage and
 * synced across tabs. Consumed through `useSyncExternalStore` (hooks/useFavorites).
 */
type Listener = () => void;

const EMPTY: ReadonlySet<string> = new Set();
const listeners = new Set<Listener>();
let cache: ReadonlySet<string> | null = null;

const isStringArray = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string');

function load(): ReadonlySet<string> {
  return new Set(readJson<string[]>(STORAGE_KEYS.favorites, [], isStringArray));
}

function emit() {
  for (const listener of listeners) listener();
}

/** Stable snapshot — the same Set instance until something changes. */
export function getFavoriteIds(): ReadonlySet<string> {
  cache ??= load();
  return cache;
}

export function getServerSnapshot(): ReadonlySet<string> {
  return EMPTY;
}

export function subscribeFavorites(listener: Listener): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEYS.favorites || e.key === null) {
      cache = load();
      emit();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

/** Adds or removes the id. Returns `true` if the book is now a favorite. */
export function toggleFavorite(id: string): boolean {
  const next = new Set(getFavoriteIds());
  const nowFavorite = !next.has(id);
  if (nowFavorite) next.add(id);
  else next.delete(id);
  cache = next;
  writeJson(STORAGE_KEYS.favorites, [...next]);
  emit();
  return nowFavorite;
}

/** Test helper: forget the in-memory copy so the next read comes from storage. */
export function resetFavoritesCache() {
  cache = null;
}
