import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router';
import { AppRoutes } from '../App';
import { STORAGE_KEYS } from '../lib/storage';

function LocationProbe() {
  const { pathname, search } = useLocation();
  return <output data-testid="location">{pathname + search}</output>;
}

async function renderCatalog(path = '/books') {
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
      <LocationProbe />
    </MemoryRouter>,
  );
  await screen.findByRole('heading', { level: 1, name: 'The library' });
  return user;
}

const bookTitles = () =>
  within(screen.getByRole('main'))
    .queryAllByRole('article')
    .map((a) => within(a).getByRole('heading').textContent);
const location = () => screen.getByTestId('location').textContent;
const resultCount = () => screen.getByText(/books? (of \d+)?$/, { selector: 'p[aria-live]' }).textContent;

describe('catalog page', () => {
  it('lists all 12 books, newest first by default (coming soon last)', async () => {
    await renderCatalog();
    const titles = bookTitles();
    expect(titles).toHaveLength(12);
    expect(titles.at(-1)).toBe('OOP Advanced Concepts');
  });

  it('searches as you type and writes the search to the URL', async () => {
    const user = await renderCatalog();
    await user.type(screen.getByRole('searchbox', { name: 'Search the library' }), 'sql');
    expect(bookTitles()).toEqual(['SQL JOINs Concept Mastery', 'SQL Handbook']);
    expect(location()).toBe('/books?q=sql');
    expect(resultCount()).toBe('2 books of 12');
  });

  it('clears the search with the clear button and with Escape', async () => {
    const user = await renderCatalog('/books?q=sql');
    await user.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(bookTitles()).toHaveLength(12);

    const input = screen.getByRole('searchbox');
    await user.type(input, 'oop');
    await user.keyboard('{Escape}');
    expect(input).toHaveValue('');
  });

  it('combines search with a category chip', async () => {
    const user = await renderCatalog();
    await user.type(screen.getByRole('searchbox'), 'concept');
    expect(bookTitles()).toHaveLength(5);
    await user.click(screen.getByRole('button', { name: 'Object-Oriented Programming' }));
    expect(bookTitles()).toEqual(['Python OOP Concept Handbook', 'OOP Concept Mastery', 'OOP Advanced Concepts']);
    expect(location()).toBe('/books?q=concept&category=oop');
  });

  it('filters by availability and sorts by title', async () => {
    const user = await renderCatalog();
    await user.selectOptions(screen.getByLabelText('Availability'), 'coming-soon');
    expect(bookTitles()).toEqual(['OOP Advanced Concepts']);

    await user.selectOptions(screen.getByLabelText('Availability'), '');
    await user.selectOptions(screen.getByLabelText('Sort by'), 'title');
    expect(bookTitles()).toEqual([...bookTitles()].sort((a, b) => a!.localeCompare(b!)));
    expect(location()).toBe('/books?sort=title');
  });

  it('disables filter options that match no books', async () => {
    await renderCatalog();
    const premium = within(screen.getByLabelText('Access')).getByRole('option', { name: 'Premium (0)' });
    expect(premium).toBeDisabled();
  });

  it('restores state from a shared URL and shows removable filter chips', async () => {
    const user = await renderCatalog('/books?q=handbook&category=devops');
    expect(bookTitles()).toEqual(['DevOps Engineering Handbook']);
    await user.click(screen.getByRole('button', { name: 'Remove filter: DevOps' }));
    expect(location()).toBe('/books?q=handbook');
    expect(bookTitles().length).toBeGreaterThan(1);
  });

  it('shows an empty state with a working reset button', async () => {
    const user = await renderCatalog('/books?q=zzzz&category=oop&sort=title');
    expect(screen.getByText('No books match your search')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /reset filters/i }));
    expect(bookTitles()).toHaveLength(12);
    expect(location()).toBe('/books?sort=title'); // sort order is kept
  });

  it('saves favorites to localStorage and filters to saved books', async () => {
    const user = await renderCatalog();
    const save = screen.getByRole('button', { name: 'Save SQL Handbook' });
    expect(save).toHaveAttribute('aria-pressed', 'false');
    await user.click(save);

    expect(screen.getByRole('button', { name: 'Remove SQL Handbook from saved books' })).toHaveAttribute('aria-pressed', 'true');
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.favorites)!)).toEqual(['sql-complete-handbook']);
    expect(location()).toBe('/books'); // clicking the heart doesn't open the book

    await user.click(screen.getByRole('button', { name: /^Saved only/ }));
    expect(bookTitles()).toEqual(['SQL Handbook']);
  });

  it('explains how to save when "Saved only" has nothing', async () => {
    await renderCatalog('/books?saved=1');
    expect(screen.getByText('No saved books yet')).toBeInTheDocument();
  });

  it('ignores unknown favorite ids left in storage', async () => {
    localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(['deleted-book']));
    await renderCatalog('/books?saved=1');
    expect(screen.getByRole('button', { name: /^Saved only/ })).toHaveTextContent('(0)');
  });

  it('focuses the search box when "/" is pressed outside a text field', async () => {
    const user = await renderCatalog();
    expect(screen.getByRole('searchbox')).not.toHaveFocus();
    await user.keyboard('/');
    expect(screen.getByRole('searchbox')).toHaveFocus();
    expect(screen.getByRole('searchbox')).toHaveValue('');
  });

  it('moves between category chips with arrow keys', async () => {
    const user = await renderCatalog();
    const group = screen.getByRole('group', { name: 'Filter by category' });
    const chips = within(group).getAllByRole('button');
    chips[0]!.focus();
    await user.keyboard('{ArrowRight}');
    expect(chips[1]).toHaveFocus();
    await user.keyboard('{End}');
    expect(chips.at(-1)).toHaveFocus();
  });

  it('shows safe direct-download links only for books that have a PDF', async () => {
    await renderCatalog();
    const downloads = screen.getAllByRole('link', { name: /^Download / });
    const expected = [
      'ChatGPT for Designers',
      'DevOps Engineering Handbook',
      'JSON & API Fundamentals',
      'Python OOP Concept Handbook',
      'SQL Handbook',
      'SQL JOINs Concept Mastery',
    ].map((title) => `Download ${title} (PDF, opens in new tab)`);
    expect(downloads.map((a) => a.getAttribute('aria-label')).sort()).toEqual(expected);
    for (const a of downloads) {
      expect(a.getAttribute('href')).toMatch(/^https:\/\/drive\.google\.com\/uc\?export=download&id=[\w-]{20,}$/);
      expect(a).toHaveAttribute('rel', 'noopener noreferrer');
      expect(a).toHaveAttribute('target', '_blank');
    }
  });
});
