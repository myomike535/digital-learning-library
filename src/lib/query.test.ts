import { describe, expect, it } from 'vitest';
import type { Book } from '../types/book';
import {
  applyQuery,
  countActiveFilters,
  DEFAULT_QUERY,
  filterBooks,
  isDefaultQuery,
  matchesText,
  parseQuery,
  sortBooks,
  toSearchParams,
  type CatalogQuery,
} from './query';

function book(id: string, overrides: Partial<Book> = {}): Book {
  return {
    id,
    slug: id,
    title: id,
    subtitle: null,
    description: { en: null, my: null },
    category: 'oop',
    tags: [],
    difficulty: null,
    author: null,
    volume: null,
    edition: null,
    pageCount: null,
    lessonCount: null,
    coverImage: null,
    previewUrl: null,
    downloadUrl: null,
    practicalZipUrl: null,
    videoUrl: null,
    accessType: 'free',
    status: 'published',
    publishedAt: null,
    featured: false,
    learningObjectives: [],
    ...overrides,
  };
}

const LIST: Book[] = [
  book('oop-1', {
    title: 'OOP Concept Mastery',
    volume: 1,
    category: 'oop',
    tags: ['oop', 'classes'],
    difficulty: 'beginner',
    publishedAt: '2026-03-01',
    description: { en: 'Learn classes and objects', my: 'Class နှင့် Object များကို လေ့လာပါ' },
  }),
  book('sql', {
    title: 'SQL Complete Handbook',
    category: 'database',
    tags: ['sql', 'database'],
    difficulty: 'intermediate',
    publishedAt: '2026-06-15',
  }),
  book('api-premium', {
    title: 'API & SDK Concept Mastery',
    volume: 1,
    edition: 'Illustrated Edition',
    category: 'api',
    tags: ['api', 'sdk'],
    accessType: 'premium',
    difficulty: 'intermediate',
    publishedAt: '2026-09-01',
  }),
  book('devops', { title: 'DevOps Engineering Handbook', category: 'devops', tags: ['devops', 'ci-cd'] }),
  book('oop-2', { title: 'OOP Advanced Concepts', volume: 2, category: 'oop', tags: ['oop'], status: 'coming-soon', difficulty: 'advanced' }),
];

const ids = (list: Book[]) => list.map((b) => b.id);
const q = (patch: Partial<CatalogQuery>): CatalogQuery => ({ ...DEFAULT_QUERY, ...patch });

describe('search', () => {
  it('matches title, description (EN + MY) and tags', () => {
    expect(ids(filterBooks(LIST, { q: 'handbook' }))).toEqual(['sql', 'devops']);
    expect(ids(filterBooks(LIST, { q: 'objects' }))).toEqual(['oop-1']);
    expect(ids(filterBooks(LIST, { q: 'လေ့လာ' }))).toEqual(['oop-1']);
    expect(ids(filterBooks(LIST, { q: 'sdk' }))).toEqual(['api-premium']);
  });

  it('is case-insensitive and ignores surrounding spaces', () => {
    expect(ids(filterBooks(LIST, { q: '  SQL  ' }))).toEqual(['sql']);
  });

  it('requires every word to match (AND)', () => {
    expect(ids(filterBooks(LIST, { q: 'oop mastery' }))).toEqual(['oop-1']);
    expect(ids(filterBooks(LIST, { q: 'oop sql' }))).toEqual([]);
  });

  it('matches hyphenated tags with or without the hyphen', () => {
    expect(matchesText(LIST[3]!, 'ci-cd')).toBe(true);
    expect(matchesText(LIST[3]!, 'ci cd')).toBe(true);
  });

  it('matches edition text', () => {
    expect(ids(filterBooks(LIST, { q: 'illustrated' }))).toEqual(['api-premium']);
  });

  it('returns everything for an empty query', () => {
    expect(filterBooks(LIST, { q: '   ' })).toHaveLength(LIST.length);
    expect(filterBooks(LIST, {})).toHaveLength(LIST.length);
  });
});

describe('filters', () => {
  it('filters by category', () => {
    expect(ids(filterBooks(LIST, { category: 'oop' }))).toEqual(['oop-1', 'oop-2']);
  });

  it('filters by difficulty', () => {
    expect(ids(filterBooks(LIST, { difficulty: 'intermediate' }))).toEqual(['sql', 'api-premium']);
    // Books with unknown difficulty never match a specific level.
    expect(ids(filterBooks(LIST, { difficulty: 'beginner' }))).toEqual(['oop-1']);
  });

  it('filters by free / premium access', () => {
    expect(ids(filterBooks(LIST, { access: 'premium' }))).toEqual(['api-premium']);
    expect(ids(filterBooks(LIST, { access: 'free' }))).toEqual(['oop-1', 'sql', 'devops', 'oop-2']);
  });

  it('filters by availability', () => {
    expect(ids(filterBooks(LIST, { status: 'coming-soon' }))).toEqual(['oop-2']);
  });

  it('filters to saved books only', () => {
    expect(ids(filterBooks(LIST, { saved: true }, new Set(['sql', 'devops'])))).toEqual(['sql', 'devops']);
    expect(filterBooks(LIST, { saved: true })).toEqual([]);
  });
});

describe('search and filters combined', () => {
  it('AND-combines every criterion', () => {
    expect(ids(filterBooks(LIST, { q: 'concept', category: 'oop' }))).toEqual(['oop-1', 'oop-2']);
    expect(ids(filterBooks(LIST, { q: 'concept', category: 'oop', status: 'published' }))).toEqual(['oop-1']);
    expect(ids(filterBooks(LIST, { q: 'mastery', access: 'free' }))).toEqual(['oop-1']);
    expect(ids(filterBooks(LIST, { difficulty: 'intermediate', access: 'free' }))).toEqual(['sql']);
    expect(ids(filterBooks(LIST, { q: 'mastery', category: 'database' }))).toEqual([]);
  });

  it('applyQuery filters then sorts', () => {
    expect(ids(applyQuery(LIST, q({ q: 'mastery', sort: 'newest' })))).toEqual(['api-premium', 'oop-1']);
    expect(ids(applyQuery(LIST, q({ q: 'mastery', sort: 'oldest' })))).toEqual(['oop-1', 'api-premium']);
  });
});

describe('sorting', () => {
  it('newest: dated (newest first), then undated (later entries first), coming-soon last', () => {
    expect(ids(sortBooks(LIST, 'newest'))).toEqual(['api-premium', 'sql', 'oop-1', 'devops', 'oop-2']);
  });

  it('oldest: dated (oldest first), then undated, coming-soon last', () => {
    expect(ids(sortBooks(LIST, 'oldest'))).toEqual(['oop-1', 'sql', 'api-premium', 'devops', 'oop-2']);
  });

  it('title: A–Z, case-insensitive, then by volume', () => {
    const list = [book('b', { title: 'beta' }), book('a2', { title: 'Alpha', volume: 2 }), book('a1', { title: 'alpha', volume: 1 })];
    expect(ids(sortBooks(list, 'title'))).toEqual(['a1', 'a2', 'b']);
  });

  it('uses natural number order in titles', () => {
    const list = [book('x10', { title: 'Part 10' }), book('x2', { title: 'Part 2' })];
    expect(ids(sortBooks(list, 'title'))).toEqual(['x2', 'x10']);
  });

  it('orders undated books by catalog position', () => {
    const list = [book('first'), book('second'), book('third')];
    expect(ids(sortBooks(list, 'newest'))).toEqual(['third', 'second', 'first']);
    expect(ids(sortBooks(list, 'oldest'))).toEqual(['first', 'second', 'third']);
  });

  it('does not mutate the input', () => {
    const copy = [...LIST];
    sortBooks(LIST, 'title');
    expect(LIST).toEqual(copy);
  });
});

describe('URL query string', () => {
  const categoryIds = new Set(['oop', 'api', 'database', 'devops']);

  it('round-trips a full query', () => {
    const query = q({ q: 'sql book', category: 'database', difficulty: 'beginner', access: 'free', status: 'published', saved: true, sort: 'title' });
    expect(parseQuery(toSearchParams(query), categoryIds)).toEqual(query);
  });

  it('omits defaults so links stay short', () => {
    expect(toSearchParams(DEFAULT_QUERY).toString()).toBe('');
    expect(toSearchParams(q({ q: 'sql' })).toString()).toBe('q=sql');
  });

  it('ignores unknown or invalid values', () => {
    const parsed = parseQuery(new URLSearchParams('category=cooking&difficulty=expert&access=paid&status=x&sort=random&saved=yes'), categoryIds);
    expect(parsed).toEqual(DEFAULT_QUERY);
  });

  it('counts active filters (not search text or sort)', () => {
    expect(countActiveFilters(q({ q: 'x', sort: 'title' }))).toBe(0);
    expect(countActiveFilters(q({ category: 'oop', access: 'free', saved: true }))).toBe(3);
    expect(isDefaultQuery(DEFAULT_QUERY)).toBe(true);
    expect(isDefaultQuery(q({ q: ' ' }))).toBe(true);
    expect(isDefaultQuery(q({ q: 'a' }))).toBe(false);
  });
});
