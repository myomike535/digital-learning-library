import { describe, expect, it } from 'vitest';
import type { Book } from '../types/book';
import { books, getBookBySlug } from './catalog';
import { formatDate, plural } from './format';
import { getRelatedBooks } from './related';
import { bookUrl } from './share';

const base = books[0]!;
const make = (id: string, overrides: Partial<Book>): Book => ({ ...base, id, slug: id, ...overrides });

describe('getRelatedBooks', () => {
  it('ranks same category (+3) and shared tags (+1), excluding the book itself', () => {
    const book = make('me', { category: 'oop', tags: ['oop', 'classes'] });
    const list = [
      book,
      make('same-cat', { category: 'oop', tags: [] }),
      make('same-cat-and-tag', { category: 'oop', tags: ['classes'] }),
      make('tag-only', { category: 'api', tags: ['oop'] }),
      make('unrelated', { category: 'devops', tags: ['ci'] }),
    ];
    expect(getRelatedBooks(book, list).map((b) => b.id)).toEqual(['same-cat-and-tag', 'same-cat', 'tag-only']);
  });

  it('puts published before coming-soon on equal scores and respects the limit', () => {
    const book = make('me', { category: 'oop', tags: [] });
    const list = [make('soon', { category: 'oop', status: 'coming-soon' }), make('out', { category: 'oop' }), make('out2', { category: 'oop' })];
    expect(getRelatedBooks(book, list).map((b) => b.id)).toEqual(['out', 'out2', 'soon']);
    expect(getRelatedBooks(book, list, 2).map((b) => b.id)).toEqual(['out', 'out2']);
  });

  it('links the two OOP volumes in the real catalog', () => {
    const vol1 = getBookBySlug('oop-concept-mastery-vol-01')!;
    expect(getRelatedBooks(vol1, books).map((b) => b.id)).toContain('oop-advanced-concepts-v2');
  });
});

describe('formatting helpers', () => {
  it('formats ISO dates and ignores invalid ones', () => {
    expect(formatDate('2026-12-01')).toBe('1 Dec 2026');
    expect(formatDate(null)).toBeNull();
    expect(formatDate('2026-02-30')).toBeNull();
  });

  it('pluralises', () => {
    expect(plural(1, 'page')).toBe('1 page');
    expect(plural(3, 'page')).toBe('3 pages');
  });
});

describe('bookUrl', () => {
  it('uses the production domain when configured, else the current origin', () => {
    expect(bookUrl('sql-complete-handbook', 'http://localhost:5173', null)).toBe('http://localhost:5173/books/sql-complete-handbook');
    expect(bookUrl('sql', 'http://localhost', 'https://lab.example.com/')).toBe('https://lab.example.com/books/sql');
  });
});
