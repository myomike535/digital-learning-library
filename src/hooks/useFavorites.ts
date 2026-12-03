import { useCallback, useMemo, useSyncExternalStore } from 'react';
import { bookIds } from '../lib/catalog';
import { getFavoriteIds, getServerSnapshot, subscribeFavorites, toggleFavorite } from '../lib/favorites';

/** Favorite book ids (only ids that still exist in the catalog). */
export function useFavorites() {
  const stored = useSyncExternalStore(subscribeFavorites, getFavoriteIds, getServerSnapshot);
  const favoriteIds = useMemo<ReadonlySet<string>>(
    () => new Set([...stored].filter((id) => bookIds.has(id))),
    [stored],
  );
  const isFavorite = useCallback((id: string) => favoriteIds.has(id), [favoriteIds]);
  return { favoriteIds, isFavorite, toggleFavorite };
}
