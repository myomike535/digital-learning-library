import type { AccessType, Book, BookStatus, Difficulty } from '../types/book';

export type SortOption = 'newest' | 'oldest' | 'title';

export const SORT_OPTIONS: ReadonlyArray<{ value: SortOption; label: string }> = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'title', label: 'Title A–Z' },
];

export const DIFFICULTY_OPTIONS: ReadonlyArray<{ value: Difficulty; label: string }> = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

export const ACCESS_OPTIONS: ReadonlyArray<{ value: AccessType; label: string }> = [
  { value: 'free', label: 'Free' },
  { value: 'premium', label: 'Premium' },
];

export const STATUS_OPTIONS: ReadonlyArray<{ value: BookStatus; label: string }> = [
  { value: 'published', label: 'Available now' },
  { value: 'coming-soon', label: 'Coming soon' },
];

/** Everything that shapes the catalog view. Mirrors the URL query string. */
export interface CatalogQuery {
  q: string;
  category: string | null;
  difficulty: Difficulty | null;
  access: AccessType | null;
  status: BookStatus | null;
  /** Only books saved as favorites. */
  saved: boolean;
  sort: SortOption;
}

export const DEFAULT_QUERY: Readonly<CatalogQuery> = Object.freeze({
  q: '',
  category: null,
  difficulty: null,
  access: null,
  status: null,
  saved: false,
  sort: 'newest',
});

/* ---------------------------- search ---------------------------- */

/** Lower-case, NFC-normalised text for comparison (Burmese-safe). */
export function normalize(text: string): string {
  return text.normalize('NFC').toLocaleLowerCase().trim();
}

function searchableText(book: Book): string {
  return normalize(
    [
      book.title,
      book.subtitle ?? '',
      book.description.en ?? '',
      book.description.my ?? '',
      book.edition ?? '',
      book.author ?? '',
      // Tags match both as written ("ci-cd") and as words ("ci cd").
      ...book.tags,
      ...book.tags.map((t) => t.replace(/-/g, ' ')),
    ].join(' \n '),
  );
}

/** Every whitespace-separated word must appear somewhere in the book's text. */
export function matchesText(book: Book, q: string): boolean {
  const words = normalize(q).split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const haystack = searchableText(book);
  return words.every((w) => haystack.includes(w));
}

/* ---------------------------- filter ---------------------------- */

/** All active criteria are AND-combined. Missing criteria = no restriction. */
export function filterBooks(
  list: readonly Book[],
  query: Partial<CatalogQuery>,
  favoriteIds: ReadonlySet<string> = new Set(),
): Book[] {
  const { q = '', category = null, difficulty = null, access = null, status = null, saved = false } = query;
  return list.filter(
    (book) =>
      (category === null || book.category === category) &&
      (difficulty === null || book.difficulty === difficulty) &&
      (access === null || book.accessType === access) &&
      (status === null || book.status === status) &&
      (!saved || favoriteIds.has(book.id)) &&
      matchesText(book, q),
  );
}

/* ----------------------------- sort ----------------------------- */

const titleCollator = new Intl.Collator('en', { sensitivity: 'base', numeric: true });

/**
 * Returns a new sorted array (input untouched).
 * - newest / oldest: published books before coming-soon ones; within each group dated
 *   books come first (by date), then undated books — for "newest" later entries in
 *   books.json count as newer, for "oldest" earlier entries come first.
 * - title: A–Z (case-insensitive, natural numbers), then by volume.
 */
export function sortBooks(list: readonly Book[], sort: SortOption): Book[] {
  const items = list.map((book, index) => ({ book, index }));
  const group = (b: Book) => (b.status === 'published' ? 0 : 1);

  items.sort((a, b) => {
    if (sort === 'title') {
      return (
        titleCollator.compare(a.book.title, b.book.title) ||
        (a.book.volume ?? 0) - (b.book.volume ?? 0) ||
        a.index - b.index
      );
    }
    const byGroup = group(a.book) - group(b.book);
    if (byGroup !== 0) return byGroup;

    const da = a.book.publishedAt;
    const db = b.book.publishedAt;
    if (da && !db) return -1;
    if (!da && db) return 1;
    const newest = sort === 'newest';
    if (da && db && da !== db) return (da < db ? -1 : 1) * (newest ? -1 : 1);
    return newest ? b.index - a.index : a.index - b.index;
  });

  return items.map(({ book }) => book);
}

/** Filter, then sort. */
export function applyQuery(list: readonly Book[], query: CatalogQuery, favoriteIds?: ReadonlySet<string>): Book[] {
  return sortBooks(filterBooks(list, query, favoriteIds), query.sort);
}

/** Number of active filters (search text and sort are not counted). */
export function countActiveFilters(query: CatalogQuery): number {
  return [query.category, query.difficulty, query.access, query.status].filter((v) => v !== null).length + (query.saved ? 1 : 0);
}

export function isDefaultQuery(query: CatalogQuery): boolean {
  return query.q.trim() === '' && countActiveFilters(query) === 0 && query.sort === DEFAULT_QUERY.sort;
}

/* ----------------------- URL <-> query ----------------------- */

function pick<T extends string>(value: string | null, allowed: ReadonlyArray<{ value: T }>): T | null {
  return allowed.find((o) => o.value === value)?.value ?? null;
}

/** Read a query from the URL. Unknown or invalid values are ignored (never throw). */
export function parseQuery(params: URLSearchParams, categoryIds: ReadonlySet<string>): CatalogQuery {
  const category = params.get('category');
  return {
    q: params.get('q') ?? '',
    category: category && categoryIds.has(category) ? category : null,
    difficulty: pick(params.get('difficulty'), DIFFICULTY_OPTIONS),
    access: pick(params.get('access'), ACCESS_OPTIONS),
    status: pick(params.get('status'), STATUS_OPTIONS),
    saved: params.get('saved') === '1',
    sort: pick(params.get('sort'), SORT_OPTIONS) ?? DEFAULT_QUERY.sort,
  };
}

/** Write a query to URL params, omitting defaults so shared links stay short. */
export function toSearchParams(query: CatalogQuery): URLSearchParams {
  const params = new URLSearchParams();
  if (query.q) params.set('q', query.q);
  if (query.category) params.set('category', query.category);
  if (query.difficulty) params.set('difficulty', query.difficulty);
  if (query.access) params.set('access', query.access);
  if (query.status) params.set('status', query.status);
  if (query.saved) params.set('saved', '1');
  if (query.sort !== DEFAULT_QUERY.sort) params.set('sort', query.sort);
  return params;
}
