import rawBooks from '../data/books.json';
import rawCategories from '../data/categories.json';
import rawCourses from '../data/courses.json';
import rawPaths from '../data/learning-paths.json';
import type { Book, Category, Course, LearningPath } from '../types/book';
import { toDownloadUrl } from './links';
import { sortBooks } from './query';
import { formatIssue, validateCatalog, validateCourses, validateLearningPaths } from './validate';

// The build already refuses an invalid catalog (`npm run validate`). At runtime we
// validate again so that a bad entry is dropped instead of rendering broken UI.
const result = validateCatalog(rawBooks, rawCategories);
const validBookIds = new Set(result.books.map((b) => b.id));
const pathsResult = validateLearningPaths(rawPaths, validBookIds);
const coursesResult = validateCourses(rawCourses, validBookIds);
const allErrors = [...result.errors, ...pathsResult.errors, ...coursesResult.errors];
if (import.meta.env.DEV && allErrors.length > 0) {
  console.error(`[catalog] ${allErrors.length} invalid entries were skipped:\n${allErrors.map(formatIssue).join('\n')}`);
}

export const books: readonly Book[] = Object.freeze(result.books);
export const categories: readonly Category[] = Object.freeze(result.categories);
export const learningPaths: readonly LearningPath[] = Object.freeze(pathsResult.items);
export const courses: readonly Course[] = Object.freeze(coursesResult.items);

const categoryById = new Map(categories.map((c) => [c.id, c]));

export const categoryIds: ReadonlySet<string> = new Set(categoryById.keys());
export const bookIds: ReadonlySet<string> = new Set(books.map((b) => b.id));

export function getCategory(id: string): Category | undefined {
  return categoryById.get(id);
}

export function getBookBySlug(slug: string): Book | undefined {
  return books.find((b) => b.slug === slug);
}

export function isPublished(book: Book): boolean {
  return book.status === 'published';
}

/** Featured + published, in catalog order. */
export function getFeaturedBooks(list: readonly Book[] = books): Book[] {
  return list.filter((b) => b.featured && isPublished(b));
}

/**
 * Published books, newest first. Books without a `publishedAt` date sort after
 * dated ones; among undated books, entries added later to books.json come first.
 */
export function getLatestBooks(limit = 4, list: readonly Book[] = books): Book[] {
  return sortBooks(list.filter(isPublished), 'newest').slice(0, limit);
}

/** Books of a learning path, in reading order (unknown ids skipped). */
export function getPathBooks(path: LearningPath): Book[] {
  return path.bookIds.map((id) => books.find((b) => b.id === id)).filter((b): b is Book => b !== undefined);
}

export function getFeaturedPaths(): LearningPath[] {
  return learningPaths.filter((p) => p.featured);
}

export function getComingSoonBooks(list: readonly Book[] = books): Book[] {
  return list.filter((b) => b.status === 'coming-soon');
}

/** Categories that have at least one book, in categories.json order. */
export function getUsedCategories(list: readonly Book[] = books): Category[] {
  const used = new Set(list.map((b) => b.category));
  return categories.filter((c) => used.has(c.id));
}

/**
 * The download URL a visitor may use, or `null`. Only free + published books
 * with a valid, allow-listed URL ever get a working download button.
 */
export function getDownloadUrl(book: Book): string | null {
  if (book.accessType !== 'free' || book.status !== 'published') return null;
  return toDownloadUrl(book.downloadUrl);
}

/** Same rules as `getDownloadUrl`, for the practical source-code ZIP. */
export function getPracticalZipUrl(book: Book): string | null {
  if (book.accessType !== 'free' || book.status !== 'published') return null;
  return toDownloadUrl(book.practicalZipUrl);
}

/** "VOL. 01 · Illustrated Edition" — only the parts that exist. */
export function formatVolumeEdition(book: Book): string | null {
  const parts: string[] = [];
  if (book.volume !== null) parts.push(`VOL. ${String(book.volume).padStart(2, '0')}`);
  if (book.edition) parts.push(book.edition);
  return parts.length ? parts.join(' · ') : null;
}
