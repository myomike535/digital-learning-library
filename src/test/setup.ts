import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import { resetProgressCache } from '../lib/courseProgress';
import { resetFavoritesCache } from '../lib/favorites';

// Build-script tests (scripts/*.test.ts) run in the Node environment — no DOM to set up.
const hasDom = typeof window !== 'undefined';

// Lazy route chunks are compiled on first use; under a cold, parallel run that can
// exceed the default 1 s wait of findBy* queries.
configure({ asyncUtilTimeout: 5000 });

if (hasDom) {
  // jsdom does not implement scrolling; the app's ScrollManager calls these.
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
  Element.prototype.scrollIntoView = vi.fn();
}

afterEach(() => {
  if (!hasDom) return;
  cleanup();
  window.localStorage.clear();
  resetFavoritesCache();
  resetProgressCache();
});
