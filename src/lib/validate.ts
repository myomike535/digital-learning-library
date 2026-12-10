/**
 * Strict validator for src/data/books.json and src/data/categories.json.
 *
 * Used in three places:
 *  - scripts/validate-catalog.ts (`npm run validate`, runs before every build)
 *  - src/lib/catalog.ts at runtime (invalid entries are dropped, never rendered)
 *  - unit tests
 *
 * Imported by Node directly (type stripping), so relative imports use explicit `.ts`.
 */
import type { Book, Category, Course, LearningPath } from '../types/book.ts';
import type { ReadingCourse } from '../types/course.ts';
import type { ToolApp } from '../types/tool.ts';
import { CATEGORY_ICON_NAMES, isCategoryIconName } from './categoryIcons.ts';
import { ALLOWED_LINK_HOSTS, isSafeExternalUrl } from './links.ts';

export type CatalogFile = 'books.json' | 'categories.json' | 'learning-paths.json' | 'courses.json' | 'tools.json' | `content/courses/${string}`;

export interface ValidationIssue {
  file: CatalogFile;
  /** e.g. `[3] "sql-complete-handbook" › previewUrl` */
  path: string;
  message: string;
}

export interface CatalogValidationResult {
  /** Only entries that passed every rule. */
  books: Book[];
  categories: Category[];
  /** Must be fixed — the build fails. */
  errors: ValidationIssue[];
  /** Informational — e.g. missing optional content to fill in later. */
  warnings: ValidationIssue[];
}

/** Every field a book must declare (use `null` / `[]` when unknown). Order = recommended JSON order. */
export const BOOK_KEYS = [
  'id',
  'slug',
  'title',
  'subtitle',
  'description',
  'category',
  'tags',
  'difficulty',
  'author',
  'volume',
  'edition',
  'pageCount',
  'lessonCount',
  'coverImage',
  'previewUrl',
  'downloadUrl',
  'practicalZipUrl',
  'videoUrl',
  'accessType',
  'status',
  'publishedAt',
  'featured',
  'learningObjectives',
] as const satisfies readonly (keyof Book)[];

// Compile-time guard: fails if the Book interface gains a field that BOOK_KEYS doesn't list.
type AssertNever<T extends never> = T;
export type BookKeysAreComplete = AssertNever<Exclude<keyof Book, (typeof BOOK_KEYS)[number]>>;

const CATEGORY_KEYS = ['id', 'label', 'icon'] as const;
const URL_FIELDS = ['previewUrl', 'downloadUrl', 'practicalZipUrl', 'videoUrl'] as const;

export const KEBAB_CASE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
/** Files directly inside public/covers — no sub-folders, no "..". */
const COVER_PATH = /^\/covers\/[a-z0-9][a-z0-9_-]*\.(?:webp|avif|jpe?g|png)$/;

const DIFFICULTIES = ['beginner', 'intermediate', 'advanced'];
const ACCESS_TYPES = ['free', 'premium'];
const STATUSES = ['published', 'coming-soon'];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isPositiveInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0;
}

export function isValidIsoDate(value: unknown): value is string {
  if (typeof value !== 'string' || !ISO_DATE.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/** Human-readable reason a URL is rejected, or `null` if it is acceptable. */
export function describeUrlProblem(value: string): string | null {
  if (isSafeExternalUrl(value)) return null;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return `"${value}" is not a valid absolute URL`;
  }
  if (url.protocol !== 'https:') return `must use https:// (got "${url.protocol}")`;
  return `host "${url.hostname}" is not allowed — allowed: ${ALLOWED_LINK_HOSTS.join(', ')} (src/lib/links.ts)`;
}

const show = (value: unknown) => (typeof value === 'string' ? `"${value}"` : JSON.stringify(value));

/* ------------------------------------------------------------------ */

function validateCategories(raw: unknown, errors: ValidationIssue[]): Category[] {
  const file: CatalogFile = 'categories.json';
  if (!Array.isArray(raw)) {
    errors.push({ file, path: '(root)', message: 'must be a JSON array of categories' });
    return [];
  }

  const valid: Category[] = [];
  const seen = new Set<string>();

  raw.forEach((entry: unknown, index) => {
    const label = `[${index}]${isRecord(entry) && typeof entry.id === 'string' ? ` "${entry.id}"` : ''}`;
    const problems: Array<[string, string]> = [];

    if (!isRecord(entry)) {
      errors.push({ file, path: label, message: 'must be an object' });
      return;
    }
    for (const key of Object.keys(entry)) {
      if (!(CATEGORY_KEYS as readonly string[]).includes(key)) problems.push([key, 'unknown field — check the spelling']);
    }
    if (!isNonEmptyString(entry.id) || !KEBAB_CASE.test(entry.id)) {
      problems.push(['id', `must be kebab-case, e.g. "web-development" (got ${show(entry.id)})`]);
    } else if (seen.has(entry.id)) {
      problems.push(['id', `duplicate id "${entry.id}"`]);
    }
    if (!isRecord(entry.label) || !isNonEmptyString(entry.label.en)) {
      problems.push(['label.en', 'is required']);
    } else {
      if (entry.label.my !== null && !isNonEmptyString(entry.label.my)) problems.push(['label.my', 'must be text or null']);
      for (const key of Object.keys(entry.label)) {
        if (key !== 'en' && key !== 'my') problems.push([`label.${key}`, 'unknown field — only "en" and "my" are allowed']);
      }
    }
    if (!isCategoryIconName(entry.icon)) {
      problems.push(['icon', `must be one of: ${CATEGORY_ICON_NAMES.join(', ')} (got ${show(entry.icon)})`]);
    }

    if (typeof entry.id === 'string') seen.add(entry.id);
    if (problems.length) {
      for (const [field, message] of problems) errors.push({ file, path: `${label} › ${field}`, message });
    } else {
      valid.push(entry as unknown as Category);
    }
  });

  return valid;
}

function validateBooks(
  raw: unknown,
  categoryIds: ReadonlySet<string>,
  errors: ValidationIssue[],
  warnings: ValidationIssue[],
): Book[] {
  const file: CatalogFile = 'books.json';
  if (!Array.isArray(raw)) {
    errors.push({ file, path: '(root)', message: 'must be a JSON array of books' });
    return [];
  }

  const valid: Book[] = [];
  const seenIds = new Set<string>();
  const seenSlugs = new Set<string>();

  raw.forEach((entry: unknown, index) => {
    const label = `[${index}]${isRecord(entry) && typeof entry.id === 'string' ? ` "${entry.id}"` : ''}`;
    if (!isRecord(entry)) {
      errors.push({ file, path: label, message: 'must be an object' });
      return;
    }

    const problems: Array<[string, string]> = [];
    const fail = (field: string, message: string) => problems.push([field, message]);
    const b = entry;

    // Shape: every field present, nothing unknown.
    for (const key of BOOK_KEYS) {
      if (!(key in b)) fail(key, 'missing field — add it with null (or [] / false) if unknown');
    }
    for (const key of Object.keys(b)) {
      if (!(BOOK_KEYS as readonly string[]).includes(key)) fail(key, 'unknown field — check the spelling');
    }

    // Identity
    if (!isNonEmptyString(b.id) || !KEBAB_CASE.test(b.id)) fail('id', `must be kebab-case (got ${show(b.id)})`);
    else if (seenIds.has(b.id)) fail('id', `duplicate id "${b.id}"`);
    if (!isNonEmptyString(b.slug) || !KEBAB_CASE.test(b.slug)) fail('slug', `must be kebab-case (got ${show(b.slug)})`);
    else if (seenSlugs.has(b.slug)) fail('slug', `duplicate slug "${b.slug}"`);

    // Text
    if (!isNonEmptyString(b.title)) fail('title', 'is required');
    for (const field of ['subtitle', 'author', 'edition'] as const) {
      if (field in b && b[field] !== null && !isNonEmptyString(b[field])) fail(field, 'must be text or null (no empty strings)');
    }
    if ('description' in b) {
      if (!isRecord(b.description)) {
        fail('description', 'must be { "en": text|null, "my": text|null }');
      } else {
        for (const lang of ['en', 'my'] as const) {
          if (!(lang in b.description)) fail(`description.${lang}`, 'missing — use null if not written yet');
          else if (b.description[lang] !== null && !isNonEmptyString(b.description[lang])) {
            fail(`description.${lang}`, 'must be text or null (no empty strings)');
          }
        }
        for (const key of Object.keys(b.description)) {
          if (key !== 'en' && key !== 'my') fail(`description.${key}`, 'unknown field — only "en" and "my" are allowed');
        }
      }
    }

    // Classification
    if (!isNonEmptyString(b.category) || !categoryIds.has(b.category)) {
      fail('category', `${show(b.category)} is not an id in categories.json`);
    }
    if ('tags' in b) {
      if (!Array.isArray(b.tags)) fail('tags', 'must be an array (use [] for none)');
      else {
        b.tags.forEach((tag: unknown, i) => {
          if (typeof tag !== 'string' || !KEBAB_CASE.test(tag)) fail(`tags[${i}]`, `must be lower-case kebab-case (got ${show(tag)})`);
        });
        if (new Set(b.tags).size !== b.tags.length) fail('tags', 'contains duplicates');
      }
    }
    if ('difficulty' in b && b.difficulty !== null && !DIFFICULTIES.includes(b.difficulty as string)) {
      fail('difficulty', `must be ${DIFFICULTIES.join(' | ')} or null (got ${show(b.difficulty)})`);
    }

    // Numbers
    for (const field of ['volume', 'pageCount', 'lessonCount'] as const) {
      if (field in b && b[field] !== null && !isPositiveInt(b[field])) fail(field, `must be a whole number > 0 or null (got ${show(b[field])})`);
    }

    // Assets & links
    if ('coverImage' in b && b.coverImage !== null) {
      if (typeof b.coverImage !== 'string' || !COVER_PATH.test(b.coverImage)) {
        fail('coverImage', `must look like "/covers/<file>.webp" (webp/avif/jpg/png) or be null (got ${show(b.coverImage)})`);
      }
    }
    for (const field of URL_FIELDS) {
      const value = b[field];
      if (value === null || value === undefined) continue;
      if (typeof value !== 'string') fail(field, 'must be a URL string or null');
      else {
        const problem = describeUrlProblem(value);
        if (problem) fail(field, problem);
      }
    }

    // Access & lifecycle
    if (!ACCESS_TYPES.includes(b.accessType as string)) fail('accessType', `must be "free" or "premium" (got ${show(b.accessType)})`);
    if (!STATUSES.includes(b.status as string)) fail('status', `must be "published" or "coming-soon" (got ${show(b.status)})`);
    if ('publishedAt' in b && b.publishedAt !== null && !isValidIsoDate(b.publishedAt)) {
      fail('publishedAt', `must be a real date "YYYY-MM-DD" or null (got ${show(b.publishedAt)})`);
    }
    if ('featured' in b && typeof b.featured !== 'boolean') fail('featured', 'must be true or false');
    if ('learningObjectives' in b) {
      if (!Array.isArray(b.learningObjectives)) fail('learningObjectives', 'must be an array of text (use [] for none)');
      else if (!b.learningObjectives.every(isNonEmptyString)) fail('learningObjectives', 'every item must be non-empty text');
    }

    // Business rules
    if (b.accessType === 'premium') {
      if (b.downloadUrl != null) fail('downloadUrl', 'must be null for premium books — anything in books.json is public to every visitor');
      if (b.practicalZipUrl != null) fail('practicalZipUrl', 'must be null for premium books — anything in books.json is public to every visitor');
    }
    if (b.status === 'coming-soon') {
      if (b.downloadUrl != null) fail('downloadUrl', 'must be null while the book is "coming-soon"');
      if (b.practicalZipUrl != null) fail('practicalZipUrl', 'must be null while the book is "coming-soon"');
    }

    if (typeof b.id === 'string') seenIds.add(b.id);
    if (typeof b.slug === 'string') seenSlugs.add(b.slug);

    if (problems.length) {
      for (const [field, message] of problems) errors.push({ file, path: `${label} › ${field}`, message });
      return;
    }

    // Valid — collect "still to fill in" hints as warnings.
    const book = b as unknown as Book;
    if (book.featured && book.status === 'coming-soon') {
      warnings.push({ file, path: `${label} › featured`, message: 'ignored until the book is published' });
    }
    const missing: string[] = [];
    if (!book.description.en) missing.push('description.en');
    if (!book.description.my) missing.push('description.my');
    if (!book.coverImage) missing.push('coverImage');
    if (book.status === 'published') {
      if (!book.publishedAt) missing.push('publishedAt');
      if (book.accessType === 'free' && !book.downloadUrl) missing.push('downloadUrl');
      if (!book.previewUrl) missing.push('previewUrl');
    }
    if (missing.length) {
      warnings.push({ file, path: label, message: `not filled in yet: ${missing.join(', ')}` });
    }
    valid.push(book);
  });

  return valid;
}

/** Validate both catalog files. Pure — no I/O. */
export function validateCatalog(rawBooks: unknown, rawCategories: unknown): CatalogValidationResult {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];
  const categories = validateCategories(rawCategories, errors);
  const categoryIds = new Set(categories.map((c) => c.id));
  const books = validateBooks(rawBooks, categoryIds, errors, warnings);
  return { books, categories, errors, warnings };
}

/* ------------------- learning paths & courses ------------------- */

export interface ListValidationResult<T> {
  items: T[];
  errors: ValidationIssue[];
}

/** Shared checks for `{ en, my }` text objects. */
function checkLocalized(value: unknown, field: string, requireEn: boolean, fail: (f: string, m: string) => void) {
  if (!isRecord(value)) {
    fail(field, 'must be { "en": text, "my": text|null }');
    return;
  }
  for (const key of Object.keys(value)) {
    if (key !== 'en' && key !== 'my') fail(`${field}.${key}`, 'unknown field — only "en" and "my" are allowed');
  }
  if (requireEn ? !isNonEmptyString(value.en) : value.en !== null && !isNonEmptyString(value.en)) {
    fail(`${field}.en`, requireEn ? 'is required' : 'must be text or null');
  }
  if (value.my !== null && !isNonEmptyString(value.my)) fail(`${field}.my`, 'must be text or null');
}

function checkBookIdList(value: unknown, field: string, bookIds: ReadonlySet<string>, minLength: number, fail: (f: string, m: string) => void) {
  if (!Array.isArray(value)) {
    fail(field, 'must be an array of book ids');
    return;
  }
  if (value.length < minLength) fail(field, `needs at least ${minLength} book id(s)`);
  value.forEach((id: unknown, i) => {
    if (typeof id !== 'string' || !bookIds.has(id)) fail(`${field}[${i}]`, `${show(id)} is not a book id in books.json`);
  });
  if (new Set(value).size !== value.length) fail(field, 'contains duplicates');
}

function validateList<T>(
  file: CatalogFile,
  raw: unknown,
  keys: readonly string[],
  check: (entry: Record<string, unknown>, fail: (field: string, message: string) => void) => void,
): ListValidationResult<T> {
  const errors: ValidationIssue[] = [];
  if (!Array.isArray(raw)) return { items: [], errors: [{ file, path: '(root)', message: 'must be a JSON array' }] };
  const items: T[] = [];
  const seen = new Set<string>();
  raw.forEach((entry: unknown, index) => {
    const label = `[${index}]${isRecord(entry) && typeof entry.id === 'string' ? ` "${entry.id}"` : ''}`;
    if (!isRecord(entry)) {
      errors.push({ file, path: label, message: 'must be an object' });
      return;
    }
    const problems: Array<[string, string]> = [];
    const fail = (field: string, message: string) => problems.push([field, message]);
    for (const key of keys) if (!(key in entry)) fail(key, 'missing field — add it with null (or [] / false) if unknown');
    for (const key of Object.keys(entry)) if (!keys.includes(key)) fail(key, 'unknown field — check the spelling');
    if (!isNonEmptyString(entry.id) || !KEBAB_CASE.test(entry.id)) fail('id', `must be kebab-case (got ${show(entry.id)})`);
    else if (seen.has(entry.id)) fail('id', `duplicate id "${entry.id}"`);
    if (typeof entry.id === 'string') seen.add(entry.id);
    check(entry, fail);
    if (problems.length) for (const [field, message] of problems) errors.push({ file, path: `${label} › ${field}`, message });
    else items.push(entry as unknown as T);
  });
  return { items, errors };
}

export const LEARNING_PATH_KEYS = ['id', 'title', 'description', 'bookIds', 'featured'] as const satisfies readonly (keyof LearningPath)[];
export const COURSE_KEYS = [
  'id',
  'title',
  'description',
  'platform',
  'url',
  'episodeCount',
  'relatedBookIds',
  'status',
] as const satisfies readonly (keyof Course)[];
export type LearningPathKeysAreComplete = AssertNever<Exclude<keyof LearningPath, (typeof LEARNING_PATH_KEYS)[number]>>;
export type CourseKeysAreComplete = AssertNever<Exclude<keyof Course, (typeof COURSE_KEYS)[number]>>;

const PLATFORMS = ['tiktok', 'youtube', 'facebook'];

export function validateLearningPaths(raw: unknown, bookIds: ReadonlySet<string>): ListValidationResult<LearningPath> {
  return validateList<LearningPath>('learning-paths.json', raw, LEARNING_PATH_KEYS, (p, fail) => {
    checkLocalized(p.title, 'title', true, fail);
    checkLocalized(p.description, 'description', false, fail);
    checkBookIdList(p.bookIds, 'bookIds', bookIds, 1, fail);
    if (typeof p.featured !== 'boolean') fail('featured', 'must be true or false');
  });
}

export function validateCourses(raw: unknown, bookIds: ReadonlySet<string>): ListValidationResult<Course> {
  return validateList<Course>('courses.json', raw, COURSE_KEYS, (c, fail) => {
    if (!isNonEmptyString(c.title)) fail('title', 'is required');
    checkLocalized(c.description, 'description', false, fail);
    if (!PLATFORMS.includes(c.platform as string)) fail('platform', `must be ${PLATFORMS.join(' | ')} (got ${show(c.platform)})`);
    if (c.url !== null) {
      if (typeof c.url !== 'string') fail('url', 'must be a URL string or null');
      else {
        const problem = describeUrlProblem(c.url);
        if (problem) fail('url', problem);
      }
    }
    if (c.episodeCount !== null && !isPositiveInt(c.episodeCount)) fail('episodeCount', 'must be a whole number > 0 or null');
    checkBookIdList(c.relatedBookIds, 'relatedBookIds', bookIds, 0, fail);
    if (!STATUSES.includes(c.status as string)) fail('status', `must be "published" or "coming-soon" (got ${show(c.status)})`);
    if (c.status === 'published' && c.url === null) fail('url', 'a published course needs a url (or set status to "coming-soon")');
  });
}

/* ------------------- tools (src/data/tools.json → public/apps/) ------------------- */

export const TOOL_KEYS = ['id', 'file', 'title', 'subtitle', 'category'] as const satisfies readonly (keyof ToolApp)[];
export type ToolKeysAreComplete = AssertNever<Exclude<keyof ToolApp, (typeof TOOL_KEYS)[number]>>;
export const TOOL_CATEGORIES = ['english', 'developer', 'study', 'dhamma'] as const;
/** A plain file name in the Utilities.Tool root — no folders, no "..". */
const TOOL_FILE = /^[A-Za-z0-9_-]+[.]html$/;

export function validateTools(raw: unknown): ListValidationResult<ToolApp> {
  const files = new Set<string>();
  return validateList<ToolApp>('tools.json', raw, TOOL_KEYS, (t, fail) => {
    if (typeof t.file !== 'string' || !TOOL_FILE.test(t.file) || t.file === 'index.html') {
      fail('file', `must be an app file name like "SqlFormatter.html" (got ${show(t.file)})`);
    } else if (files.has(t.file)) {
      fail('file', `"${t.file}" is listed twice`);
    } else {
      files.add(t.file);
    }
    if (!isNonEmptyString(t.title)) fail('title', 'is required');
    if (t.subtitle !== null && !isNonEmptyString(t.subtitle)) fail('subtitle', 'must be text or null');
    if (!(TOOL_CATEGORIES as readonly unknown[]).includes(t.category)) {
      fail('category', `must be ${TOOL_CATEGORIES.join(' | ')} (got ${show(t.category)})`);
    }
  });
}

export function formatIssue(issue: ValidationIssue): string {
  return `${issue.file} › ${issue.path}: ${issue.message}`;
}

/* ------------------- reading courses (src/content/courses/<id>/course.json) ------------------- */

export const READING_COURSE_KEYS = [
  'id',
  'title',
  'subtitle',
  'description',
  'level',
  'category',
  'bookId',
  'status',
  'outcomes',
  'lessons',
] as const satisfies readonly (keyof ReadingCourse)[];
export type ReadingCourseKeysAreComplete = AssertNever<Exclude<keyof ReadingCourse, (typeof READING_COURSE_KEYS)[number]>>;

const LESSON_KEYS = ['id', 'title', 'summary', 'summaryMy'];
/** "01-intro", "10-mini-project" — 2-digit number first so files sort in reading order. */
export const LESSON_ID = /^[0-9]{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/;
const COURSE_STATUSES = ['draft', 'published'];

export interface ReadingCourseRefs {
  bookIds: ReadonlySet<string>;
  categoryIds: ReadonlySet<string>;
}

/**
 * Validates one course.json. `folder` is the directory name — it must equal the course id.
 * Lesson files and quiz blocks are checked separately by the lesson compiler (scripts/).
 */
export function validateReadingCourse(raw: unknown, folder: string, refs: ReadingCourseRefs): { course: ReadingCourse | null; errors: ValidationIssue[] } {
  const file: CatalogFile = `content/courses/${folder}/course.json`;
  const errors: ValidationIssue[] = [];
  const fail = (path: string, message: string) => errors.push({ file, path, message });
  if (!isRecord(raw)) {
    fail('(root)', 'must be a JSON object');
    return { course: null, errors };
  }
  for (const key of READING_COURSE_KEYS) if (!(key in raw)) fail(key, 'missing field — add it with null (or []) if unknown');
  for (const key of Object.keys(raw)) if (!(READING_COURSE_KEYS as readonly string[]).includes(key)) fail(key, 'unknown field — check the spelling');

  if (raw.id !== folder) fail('id', `must equal the folder name "${folder}" (got ${show(raw.id)})`);
  if (!KEBAB_CASE.test(folder)) fail('id', `folder name "${folder}" must be kebab-case`);
  if (!isNonEmptyString(raw.title)) fail('title', 'is required');
  if (raw.subtitle !== null && !isNonEmptyString(raw.subtitle)) fail('subtitle', 'must be text or null');
  checkLocalized(raw.description, 'description', true, fail);
  if (!DIFFICULTIES.includes(raw.level as string)) fail('level', `must be ${DIFFICULTIES.join(' | ')} (got ${show(raw.level)})`);
  if (typeof raw.category !== 'string' || !refs.categoryIds.has(raw.category)) fail('category', `${show(raw.category)} is not a category id in categories.json`);
  if (raw.bookId !== null && (typeof raw.bookId !== 'string' || !refs.bookIds.has(raw.bookId))) {
    fail('bookId', `${show(raw.bookId)} is not a book id in books.json (use null if the course has no handbook)`);
  }
  if (!COURSE_STATUSES.includes(raw.status as string)) fail('status', `must be "draft" or "published" (got ${show(raw.status)})`);
  if (!Array.isArray(raw.outcomes)) fail('outcomes', 'must be an array of { "en": text, "my": text|null }');
  else raw.outcomes.forEach((o: unknown, i) => checkLocalized(o, `outcomes[${i}]`, true, fail));

  if (!Array.isArray(raw.lessons) || raw.lessons.length === 0) {
    fail('lessons', 'must be a non-empty array');
  } else {
    const seen = new Set<string>();
    raw.lessons.forEach((lesson: unknown, i) => {
      const at = `lessons[${i}]`;
      if (!isRecord(lesson)) {
        fail(at, 'must be an object { id, title, summary, summaryMy }');
        return;
      }
      for (const key of LESSON_KEYS) if (!(key in lesson)) fail(`${at} › ${key}`, 'missing field');
      for (const key of Object.keys(lesson)) if (!LESSON_KEYS.includes(key)) fail(`${at} › ${key}`, 'unknown field — check the spelling');
      if (typeof lesson.id !== 'string' || !LESSON_ID.test(lesson.id)) {
        fail(`${at} › id`, `must look like "03-select-where" (got ${show(lesson.id)})`);
      } else {
        if (seen.has(lesson.id)) fail(`${at} › id`, `duplicate lesson id "${lesson.id}"`);
        seen.add(lesson.id);
        const expected = String(i + 1).padStart(2, '0');
        if (!lesson.id.startsWith(`${expected}-`)) fail(`${at} › id`, `lesson ${i + 1} must start with "${expected}-" (got "${lesson.id}")`);
      }
      if (!isNonEmptyString(lesson.title)) fail(`${at} › title`, 'is required');
      if (!isNonEmptyString(lesson.summary)) fail(`${at} › summary`, 'is required (English)');
      if (lesson.summaryMy !== null && !isNonEmptyString(lesson.summaryMy)) fail(`${at} › summaryMy`, 'must be Myanmar text or null');
    });
  }
  return { course: errors.length ? null : (raw as unknown as ReadingCourse), errors };
}
