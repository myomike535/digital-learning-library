import { Suspense, useLayoutEffect, ViewTransition } from 'react';
import { Outlet, useLocation } from 'react-router';
import { ErrorBoundary } from './ErrorBoundary';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

/**
 * Scroll to the #hash target after navigation, otherwise to the top on page change.
 * Layout effect: runs before the View Transition takes its "new" snapshot, so the page
 * fades in already scrolled to the right place.
 */
function ScrollManager() {
  const { pathname, hash } = useLocation();
  useLayoutEffect(() => {
    if (hash) {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) {
        el.scrollIntoView();
        return;
      }
    }
    // "instant" overrides the CSS smooth scrolling: a new page must start at the top,
    // not fade in mid-page and then glide up.
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, hash]);
  return null;
}

function PageFallback() {
  return (
    <div role="status" className="grid min-h-[50vh] place-items-center text-sm text-muted">
      Loading…
    </div>
  );
}

export function PageShell() {
  const { pathname } = useLocation();
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-surface px-4 py-2 font-semibold text-ink shadow-lg focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <ScrollManager />
      <Navbar />
      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        <ErrorBoundary resetKey={pathname}>
          {/* Suspense stays OUTSIDE the keyed transition: a remounted boundary would flash
              "Loading…" while a lazy page loads; this way the old page stays until the new one is ready.
              Route changes cross-fade (page-exit / page-enter in index.css). default="none":
              in-page updates such as typing a search never animate the whole page. */}
          <Suspense fallback={<PageFallback />}>
            <ViewTransition key={pathname} enter="page-enter" exit="page-exit" default="none">
              <Outlet />
            </ViewTransition>
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
    </div>
  );
}
