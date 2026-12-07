import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { App } from './App';
import { ErrorBoundary } from './components/layout/ErrorBoundary';
import { clearReloadFlag, reloadOnce } from './lib/reload';

// Vite fires this when a preloaded chunk is missing (an older tab after a new deploy).
window.addEventListener('vite:preloadError', (event) => {
  if (reloadOnce()) event.preventDefault();
});

// The browser aborts a View Transition when the viewport changes mid-animation (phone address bar,
// rotation). React reports that as a global error; the page itself is fine, so keep the console clean.
const isAbortedTransition = (value: unknown) =>
  value instanceof DOMException && /^Transition was (aborted|skipped)/.test(value.message);
window.addEventListener('error', (event) => {
  if (isAbortedTransition(event.error)) event.preventDefault();
});
window.addEventListener('unhandledrejection', (event) => {
  if (isAbortedTransition(event.reason)) event.preventDefault();
});

const root = document.getElementById('root');
if (!root) throw new Error('Root element #root not found');

createRoot(root).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);

// Started fine — allow one automatic reload again for a future deploy.
window.setTimeout(clearReloadFlag, 10_000);
