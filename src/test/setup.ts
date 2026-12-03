import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import { resetFavoritesCache } from '../lib/favorites';

// Lazy route chunks are compiled on first use; under a cold, parallel run that can
// exceed the default 1 s wait of findBy* queries.
configure({ asyncUtilTimeout: 5000 });

// jsdom does not implement scrolling; the app's ScrollManager calls these.
window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
Element.prototype.scrollIntoView = vi.fn();

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  resetFavoritesCache();
});
