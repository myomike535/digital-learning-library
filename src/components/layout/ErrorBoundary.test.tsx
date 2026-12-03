import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { AppRoutes } from '../../App';
import { isChunkLoadError } from '../../lib/reload';
import { ErrorBoundary } from './ErrorBoundary';

function Boom({ message }: { message: string }): never {
  throw new Error(message);
}

afterEach(() => {
  vi.restoreAllMocks();
  sessionStorage.clear();
});

describe('ErrorBoundary', () => {
  it('shows a friendly message instead of a blank page', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <ErrorBoundary>
        <Boom message="kaboom" />
      </ErrorBoundary>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
    expect(screen.getByRole('button', { name: 'Reload page' })).toBeInTheDocument();
  });

  it('recovers when the reset key (route) changes', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { rerender } = render(
      <ErrorBoundary resetKey="/a">
        <Boom message="kaboom" />
      </ErrorBoundary>,
    );
    expect(screen.getByRole('alert')).toBeInTheDocument();
    rerender(
      <ErrorBoundary resetKey="/b">
        <p>fine now</p>
      </ErrorBoundary>,
    );
    expect(screen.getByText('fine now')).toBeInTheDocument();
  });

  it('recognises chunk-load failures after a new deploy', () => {
    expect(isChunkLoadError(new TypeError('Failed to fetch dynamically imported module: /assets/x.js'))).toBe(true);
    expect(isChunkLoadError(new Error('Importing a module script failed.'))).toBe(true);
    expect(isChunkLoadError(new Error('Cannot read properties of undefined'))).toBe(false);
  });

  it('explains a chunk failure as a new version when the one-time reload was already used', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    sessionStorage.setItem('mll:chunk-reload', '1'); // reload already attempted → no loop
    render(
      <ErrorBoundary>
        <Boom message="Failed to fetch dynamically imported module: /assets/x.js" />
      </ErrorBoundary>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('A new version is available');
  });
});

describe('document metadata', () => {
  it('sets title, canonical, og tags and noindex per route', async () => {
    render(
      <MemoryRouter initialEntries={['/favorites']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    await screen.findByRole('heading', { level: 1, name: 'Your saved books' });
    expect(document.title).toBe('Saved books · Myo’ Learning Lab');
    expect(document.head.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex');
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(`${window.location.origin}/favorites`);
    expect(document.head.querySelector('meta[property="og:title"]')?.getAttribute('content')).toBe('Saved books · Myo’ Learning Lab');
  });

  it('removes noindex again on indexable pages', async () => {
    render(
      <MemoryRouter initialEntries={['/about']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    await screen.findByRole('heading', { level: 1, name: /About/ });
    expect(document.head.querySelector('meta[name="robots"]')).toBeNull();
  });
});
