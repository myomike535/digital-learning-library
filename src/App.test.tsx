import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { AppRoutes } from './App';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );
}

describe('app smoke tests', () => {
  it('renders the home page with the tagline and all sections', () => {
    renderAt('/');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('One Library.Unlimited Learning.');
    for (const name of [
      'Start with these handbooks',
      'New releases',
      'Follow a path, book by book',
      'Browse the library',
      'IT short video courses',
      'Coming soon',
      'About Myo’ Learning Lab',
    ]) {
      expect(screen.getByRole('heading', { level: 2, name })).toBeInTheDocument();
    }
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('links TikTok and hides Facebook while it is not configured', () => {
    renderAt('/');
    const tiktok = screen.getAllByRole('link', { name: /tiktok/i });
    expect(tiktok.length).toBeGreaterThan(0);
    for (const a of tiktok) expect(a).toHaveAttribute('href', 'https://www.tiktok.com/@myolearninglab');
    expect(screen.queryByRole('link', { name: /facebook/i })).not.toBeInTheDocument();
  });

  it('shows no invented statistics (download counts, reviews, learners…)', () => {
    renderAt('/');
    const text = document.body.textContent ?? '';
    expect(text).not.toMatch(/\d[\d,.]*\s*[kKmM]?\+?\s*(downloads|readers|students|learners|reviews|ratings|users)/i);
    expect(text).not.toMatch(/★|⭐|\d(\.\d)?\s*\/\s*5/);
  });

  it('filters the catalog page from the URL query', async () => {
    renderAt('/books?q=sql');
    expect(await screen.findByRole('heading', { level: 1, name: 'The library' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'SQL Handbook' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Vibe Coding Handbook' })).not.toBeInTheDocument();
  });

  it('shows an empty state with a reset action when nothing matches', async () => {
    renderAt('/books?q=zzzz-no-match');
    expect(await screen.findByText('No books match your search')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /reset filters/i })).toBeInTheDocument();
  });

  it('shows "Book not found" for an unknown slug', async () => {
    renderAt('/books/does-not-exist');
    expect(await screen.findByRole('heading', { level: 1, name: 'Book not found' })).toBeInTheDocument();
  });

  it('only renders download links for books that have a PDF', () => {
    renderAt('/');
    const labels = screen.queryAllByRole('link', { name: /^Download / }).map((a) => a.getAttribute('aria-label'));
    expect(labels.length).toBeGreaterThan(0);
    for (const title of ['OOP Concept Mastery', 'Vibe Coding Handbook', 'OOP Advanced Concepts']) {
      expect(labels).not.toContain(`Download ${title} (PDF, opens in new tab)`);
    }
  });
});
