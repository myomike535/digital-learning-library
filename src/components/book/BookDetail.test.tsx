import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import type { Book } from '../../types/book';
import type { SiteConfig } from '../../config/site';
import { getBookBySlug } from '../../lib/catalog';
import { BookDetail } from './BookDetail';

const ID = '1AbCdEfGhIjKlMnOpQrStUv';
const DRIVE = `https://drive.google.com/file/d/${ID}/view?usp=sharing`;
const ZIP = 'https://github.com/user/repo/archive/refs/heads/main.zip';
const VIDEO = 'https://www.youtube.com/watch?v=abc';
const NO_CONTACT: SiteConfig['contact'] = { email: null, facebook: null, telegram: null };

// Fixtures reuse a real id so favorites resolve against the catalog.
// Real catalog entry with its links removed, so each test adds only what it needs.
const base: Book = { ...getBookBySlug('sql-handbook')!, previewUrl: null, downloadUrl: null };
const book = (overrides: Partial<Book>): Book => ({ ...base, ...overrides });

const FULL = book({
  description: { en: 'Everything about SQL.', my: 'SQL အကြောင်း' },
  difficulty: 'beginner',
  pageCount: 120,
  lessonCount: 12,
  author: 'Myo',
  publishedAt: '2026-12-01',
  previewUrl: DRIVE,
  downloadUrl: DRIVE,
  practicalZipUrl: ZIP,
  videoUrl: VIDEO,
  learningObjectives: ['Write SELECT queries', 'Design tables'],
});

function renderDetail(b: Book, contact: SiteConfig['contact'] = NO_CONTACT, related: Book[] = []) {
  const user = userEvent.setup();
  render(
    <MemoryRouter>
      <BookDetail book={b} related={related} shareUrl="https://lab.example.com/books/sql-complete-handbook" contact={contact} />
    </MemoryRouter>,
  );
  return user;
}

const link = (name: RegExp) => screen.getByRole('link', { name });

afterEach(() => {
  // Remove per-test navigator stubs.
  Reflect.deleteProperty(navigator, 'share');
  vi.restoreAllMocks();
});

describe('free, published book with every field', () => {
  it('shows download, source-code and video links that open safely in a new tab', () => {
    renderDetail(FULL);
    const download = link(/download pdf/i);
    expect(download).toHaveAttribute('href', `https://drive.google.com/uc?export=download&id=${ID}`);
    expect(link(/source code/i)).toHaveAttribute('href', ZIP);
    expect(link(/watch video/i)).toHaveAttribute('href', VIDEO);
    for (const a of [download, link(/source code/i), link(/watch video/i)]) {
      expect(a).toHaveAttribute('target', '_blank');
      expect(a).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });

  it('shows metadata, both descriptions, learning objectives and tag links', () => {
    renderDetail(FULL);
    expect(screen.getByRole('heading', { level: 1, name: 'SQL Handbook' })).toBeInTheDocument();
    expect(screen.getByText('SQL အကြောင်း')).toHaveAttribute('lang', 'my');
    const details = screen.getByRole('region', { name: 'Details' });
    expect(within(details).getByText('120')).toBeInTheDocument();
    expect(within(details).getByText('1 Dec 2026')).toHaveAttribute('dateTime', '2026-12-01');
    expect(within(details).getByText('Beginner')).toBeInTheDocument();
    expect(screen.getByText('Design tables')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'sql' })).toHaveAttribute('href', '/books?q=sql');
  });

  it('loads the Drive preview only on request and always offers "Open PDF"', async () => {
    const user = renderDetail(FULL);
    const preview = screen.getByRole('region', { name: 'Preview' });
    expect(within(preview).queryByTitle(/pdf preview/i)).not.toBeInTheDocument();
    expect(within(preview).getAllByRole('link', { name: /open (the )?pdf/i })[0]).toHaveAttribute('href', `https://drive.google.com/file/d/${ID}/view`);

    await user.click(within(preview).getByRole('button', { name: 'Load preview' }));
    const frame = within(preview).getByTitle('PDF preview: SQL Handbook');
    expect(frame).toHaveAttribute('src', `https://drive.google.com/file/d/${ID}/preview`);
    expect(frame).toHaveAttribute('sandbox');
  });
});

describe('missing data', () => {
  it('renders gracefully with nothing but the required fields', () => {
    renderDetail(base);
    expect(screen.getByText('No download is available for this book yet.')).toBeInTheDocument();
    expect(screen.getByText(/description for this book hasn’t been added yet/)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /download/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Preview' })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'What you’ll learn' })).not.toBeInTheDocument();
    const details = screen.getByRole('region', { name: 'Details' });
    expect(within(details).queryByText('Pages')).not.toBeInTheDocument();
  });

  it('ignores unsafe links instead of rendering them', () => {
    renderDetail(book({ downloadUrl: 'http://drive.google.com/x', videoUrl: 'javascript:alert(1)', previewUrl: 'https://evil.example.com/a.pdf' }));
    expect(screen.queryByRole('link', { name: /download|watch video/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Preview' })).not.toBeInTheDocument();
  });

  it('offers "Open PDF" without an embed for non-Drive preview links', () => {
    renderDetail(book({ previewUrl: 'https://github.com/user/repo/blob/main/book.pdf' }));
    const preview = screen.getByRole('region', { name: 'Preview' });
    expect(within(preview).getByText(/can’t be previewed here/)).toBeInTheDocument();
    expect(within(preview).queryByRole('button', { name: 'Load preview' })).not.toBeInTheDocument();
  });
});

describe('premium book', () => {
  // Even if a download URL slipped past the validator, the page must not expose it.
  const premium = book({ accessType: 'premium', downloadUrl: DRIVE, practicalZipUrl: ZIP, previewUrl: DRIVE });

  it('never shows download links, and shows an inquiry action instead', () => {
    renderDetail(premium, { email: 'hello@example.com', facebook: 'https://www.facebook.com/example', telegram: null });
    expect(screen.queryByRole('link', { name: /download|source code/i })).not.toBeInTheDocument();
    expect(link(/ask about this book/i)).toHaveAttribute('href', 'mailto:hello@example.com?subject=Premium%20inquiry%3A%20SQL%20Handbook');
    expect(link(/message on facebook/i)).toHaveAttribute('rel', 'noopener noreferrer');
    expect(screen.queryByRole('link', { name: /telegram/i })).not.toBeInTheDocument();
  });

  it('says contact details are coming when none are configured', () => {
    renderDetail(premium);
    expect(screen.getByText(/contact details for premium books will be added soon/i)).toBeInTheDocument();
  });

  it('still allows a sample preview', () => {
    renderDetail(premium);
    expect(screen.getByRole('region', { name: 'Preview' })).toBeInTheDocument();
  });
});

describe('coming-soon book', () => {
  it('explains it is not released and shows no download', () => {
    renderDetail(book({ status: 'coming-soon', downloadUrl: DRIVE }));
    expect(screen.getByText('This book hasn’t been released yet.')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /download/i })).not.toBeInTheDocument();
    expect(link(/follow for release updates/i)).toHaveAttribute('href', 'https://www.tiktok.com/@myolearninglab');
    expect(within(screen.getByRole('region', { name: 'Details' })).queryByText('Access')).not.toBeInTheDocument();
  });
});

describe('favorite + share', () => {
  it('toggles the favorite', async () => {
    const user = renderDetail(base);
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByRole('button', { name: 'Saved' })).toHaveAttribute('aria-pressed', 'true');
  });

  const stubPointer = (coarse: boolean) =>
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: (query: string) => ({ matches: coarse && query === '(pointer: coarse)', media: query }),
    });

  it('uses the native share sheet on touch devices', async () => {
    stubPointer(true);
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', { value: share, configurable: true });
    const user = renderDetail(base);
    await user.click(screen.getByRole('button', { name: 'Share' }));
    expect(share).toHaveBeenCalledWith(expect.objectContaining({ url: 'https://lab.example.com/books/sql-complete-handbook' }));
    Reflect.deleteProperty(window, 'matchMedia');
  });

  it('copies the link on desktop even when a share sheet exists', async () => {
    stubPointer(false);
    const share = vi.fn();
    Object.defineProperty(navigator, 'share', { value: share, configurable: true });
    const user = renderDetail(base);
    await user.click(screen.getByRole('button', { name: 'Share' }));
    expect(share).not.toHaveBeenCalled();
    expect(await screen.findByRole('button', { name: 'Link copied' })).toBeInTheDocument();
    Reflect.deleteProperty(window, 'matchMedia');
  });

  it('falls back to copying the link', async () => {
    const user = renderDetail(base);
    await user.click(screen.getByRole('button', { name: 'Share' }));
    expect(await screen.findByRole('button', { name: 'Link copied' })).toBeInTheDocument();
    expect(await navigator.clipboard.readText()).toBe('https://lab.example.com/books/sql-complete-handbook');
  });

  it('shows the link for manual copying when the clipboard is blocked', async () => {
    const user = renderDetail(base);
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'));
    await user.click(screen.getByRole('button', { name: 'Share' }));
    expect(await screen.findByLabelText('Copy this link')).toHaveValue('https://lab.example.com/books/sql-complete-handbook');
  });
});

describe('related books', () => {
  it('lists related books and hides the section when there are none', () => {
    const other = getBookBySlug('json-api-fundamentals')!;
    renderDetail(base, NO_CONTACT, [other]);
    const related = screen.getByRole('region', { name: 'Related books' });
    expect(within(related).getByRole('link', { name: 'JSON & API Fundamentals' })).toHaveAttribute('href', '/books/json-api-fundamentals');
  });
});
