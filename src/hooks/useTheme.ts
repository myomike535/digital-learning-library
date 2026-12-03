import { useCallback, useState } from 'react';
import { readJson, STORAGE_KEYS, writeJson } from '../lib/storage';

export type Theme = 'light' | 'dark';

interface Prefs {
  theme?: Theme;
  [key: string]: unknown;
}

const isPrefs = (v: unknown): v is Prefs => typeof v === 'object' && v !== null && !Array.isArray(v);

function currentTheme(): Theme {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

/** Theme is applied before paint by index.html; this hook keeps it in sync and persists changes. */
export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(currentTheme);

  const setTheme = useCallback((next: Theme) => {
    const root = document.documentElement;
    root.classList.toggle('dark', next === 'dark');
    root.style.colorScheme = next;
    const prefs = readJson<Prefs>(STORAGE_KEYS.prefs, {}, isPrefs);
    writeJson(STORAGE_KEYS.prefs, { ...prefs, theme: next });
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(currentTheme() === 'dark' ? 'light' : 'dark');
  }, [setTheme]);

  return { theme, setTheme, toggleTheme };
}
