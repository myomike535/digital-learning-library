import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCw } from 'lucide-react';
import { isChunkLoadError, reloadOnce } from '../../lib/reload';
import { buttonClasses } from '../ui/buttonStyles';

interface ErrorBoundaryProps {
  children: ReactNode;
  /** Changing this value (e.g. the route path) clears the error. */
  resetKey?: string;
}

interface ErrorBoundaryState {
  error: Error | null;
  resetKey?: string;
}

/**
 * Catches render errors so one broken page never blanks the whole site.
 * A failed lazy-chunk load (old tab after a new deploy) reloads the page once.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null, resetKey: this.props.resetKey };

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return { error };
  }

  static getDerivedStateFromProps(props: ErrorBoundaryProps, state: ErrorBoundaryState): Partial<ErrorBoundaryState> | null {
    if (props.resetKey !== state.resetKey) return { error: null, resetKey: props.resetKey };
    return null;
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (isChunkLoadError(error) && reloadOnce()) return;
    // Visible in the browser console / Vercel logs when users report a problem.
    console.error('[app] Unexpected error', error, info.componentStack);
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    const outdated = isChunkLoadError(error);
    return (
      <div role="alert" className="mx-auto grid min-h-[50vh] max-w-xl place-items-center px-4 py-16 text-center">
        <div>
          <AlertTriangle aria-hidden="true" className="mx-auto mb-4 size-10 text-amber-500" />
          <h1 className="text-2xl font-bold text-ink">{outdated ? 'A new version is available' : 'Something went wrong'}</h1>
          <p className="mt-2 text-muted">
            {outdated
              ? 'The library was updated while this page was open. Reload to continue.'
              : 'This page couldn’t be displayed. Reloading usually fixes it.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => window.location.reload()} className={buttonClasses('primary', 'md')}>
              <RotateCw aria-hidden="true" className="size-4" />
              Reload page
            </button>
            <a href="/" className={buttonClasses('secondary', 'md')}>
              Go to home page
            </a>
          </div>
        </div>
      </div>
    );
  }
}
