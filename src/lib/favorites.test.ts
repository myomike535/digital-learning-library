import { describe, expect, it, vi } from 'vitest';
import { getFavoriteIds, resetFavoritesCache, subscribeFavorites, toggleFavorite } from './favorites';
import { STORAGE_KEYS } from './storage';

describe('favorites store', () => {
  it('starts empty and toggles ids on and off', () => {
    expect(getFavoriteIds().size).toBe(0);
    expect(toggleFavorite('sql')).toBe(true);
    expect(getFavoriteIds().has('sql')).toBe(true);
    expect(toggleFavorite('sql')).toBe(false);
    expect(getFavoriteIds().has('sql')).toBe(false);
  });

  it('persists to localStorage and reloads', () => {
    toggleFavorite('a');
    toggleFavorite('b');
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.favorites)!)).toEqual(['a', 'b']);
    resetFavoritesCache();
    expect([...getFavoriteIds()]).toEqual(['a', 'b']);
  });

  it('survives corrupt or wrongly-shaped storage', () => {
    localStorage.setItem(STORAGE_KEYS.favorites, '{not json');
    expect(getFavoriteIds().size).toBe(0);
    resetFavoritesCache();
    localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify({ a: 1 }));
    expect(getFavoriteIds().size).toBe(0);
    resetFavoritesCache();
    localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(['ok', 3]));
    expect(getFavoriteIds().size).toBe(0);
  });

  it('returns a stable snapshot until something changes', () => {
    const first = getFavoriteIds();
    expect(getFavoriteIds()).toBe(first);
    toggleFavorite('x');
    expect(getFavoriteIds()).not.toBe(first);
  });

  it('notifies subscribers, including changes from another tab', () => {
    const listener = vi.fn();
    const unsubscribe = subscribeFavorites(listener);
    toggleFavorite('a');
    expect(listener).toHaveBeenCalledTimes(1);

    localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(['from-other-tab']));
    window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEYS.favorites }));
    expect(listener).toHaveBeenCalledTimes(2);
    expect([...getFavoriteIds()]).toEqual(['from-other-tab']);

    unsubscribe();
    toggleFavorite('b');
    expect(listener).toHaveBeenCalledTimes(2);
  });
});
