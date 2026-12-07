import { describe, expect, it } from 'vitest';
import rawBooks from '../data/books.json';
import rawCategories from '../data/categories.json';
import rawCourses from '../data/courses.json';
import rawPaths from '../data/learning-paths.json';
import { BOOK_KEYS, describeUrlProblem, isValidIsoDate, validateCatalog, validateCourses, validateLearningPaths } from './validate';

type RawBook = Record<string, unknown>;

/** A minimal valid book; override fields per test. */
function makeBook(overrides: RawBook = {}): RawBook {
  return {
    id: 'test-book',
    slug: 'test-book',
    title: 'Test Book',
    subtitle: null,
    description: { en: null, my: null },
    category: 'oop',
    tags: ['oop'],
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

const DRIVE = 'https://drive.google.com/file/d/abc123/view?usp=sharing';

function errorsFor(books: unknown[]) {
  return validateCatalog(books, rawCategories).errors;
}

function expectError(book: RawBook, fieldFragment: string, messageFragment?: string) {
  const errors = errorsFor([book]);
  const match = errors.find((e) => e.path.includes(fieldFragment) && (!messageFragment || e.message.includes(messageFragment)));
  expect(match, `expected an error on "${fieldFragment}", got: ${JSON.stringify(errors)}`).toBeDefined();
}

describe('the real catalog', () => {
  const result = validateCatalog(rawBooks, rawCategories);

  it('has no validation errors', () => {
    expect(result.errors).toEqual([]);
  });

  it('contains the 9 initial books plus the 3 added from the Drive collection', () => {
    expect(result.books.map((b) => `${b.title}${b.volume ? ` VOL. ${b.volume}` : ''}`)).toEqual([
      'OOP Concept Mastery VOL. 1',
      'API & SDK Concept Mastery VOL. 1',
      'SQL Handbook',
      'JSON & API Fundamentals',
      'Tailwind CSS v4 Handbook',
      'Mobile App Release Handbook',
      'DevOps Engineering Handbook',
      'Vibe Coding Handbook',
      'OOP Advanced Concepts VOL. 2',
      'ChatGPT for Designers',
      'SQL JOINs Concept Mastery VOL. 1',
      'Python OOP Concept Handbook',
    ]);
    expect(result.books.find((b) => b.id === 'api-sdk-concept-mastery-v1')?.edition).toBe('Illustrated Edition');
    expect(result.books.find((b) => b.id === 'oop-advanced-concepts-v2')?.status).toBe('coming-soon');
  });

  // The six PDFs the owner shared (Drive, 07-Dec). No other book may gain a link by accident.
  const SHARED_PDFS: Record<string, string> = {
    'devops-engineering-handbook': '1O1wZr2oeYHW67QAhAUiHcfh5GFACAcBG',
    'chatgpt-for-designers': '15RRqLOBOMwlZprFaPi3obWTJYpQSb10a',
    'sql-complete-handbook': '1OiXQ5wcRzeG95mgQU7ijGTpjkny5J9hV',
    'sql-joins-concept-mastery-v1': '1l1oyn9GbdgTSWLVMewxyaIUgWwDZLaCu',
    'python-oop-concept-handbook': '1vZmxQfbHf7-oQ1oLizqbRxhfInghVouU',
    'json-api-fundamentals': '1i9MaCozVSJItqyU5UhtIJNiCyoLT3Ybt',
  };

  it('links only the PDFs that were actually shared', () => {
    for (const book of result.books) {
      const fileId = SHARED_PDFS[book.id];
      if (fileId) {
        expect(book.previewUrl).toBe(`https://drive.google.com/file/d/${fileId}/view?usp=drivesdk`);
        expect(book.downloadUrl).toBe(book.previewUrl);
        expect(book.accessType).toBe('free');
      } else {
        expect(book.previewUrl).toBeNull();
        expect(book.downloadUrl).toBeNull();
      }
    }
  });

  it('invents no covers, counts, dates or other links', () => {
    for (const book of result.books) {
      expect(book.practicalZipUrl).toBeNull();
      expect(book.videoUrl).toBeNull();
      expect(book.coverImage).toBeNull();
      expect(book.pageCount).toBeNull();
      expect(book.lessonCount).toBeNull();
      expect(book.publishedAt).toBeNull();
    }
  });

  it('declares every field in the recommended order', () => {
    for (const book of rawBooks as RawBook[]) expect(Object.keys(book)).toEqual([...BOOK_KEYS]);
  });

  it('gives every category an English and Burmese label', () => {
    for (const c of result.categories) {
      expect(c.label.en).toBeTruthy();
      expect(c.label.my).toBeTruthy();
    }
  });

  it('reports missing optional content as warnings, not errors', () => {
    expect(result.warnings.length).toBeGreaterThan(0);
    expect(result.warnings.every((w) => w.message.startsWith('not filled in yet'))).toBe(true);
  });
});

describe('book validation rules', () => {
  it('accepts a minimal valid book and a fully filled one', () => {
    expect(errorsFor([makeBook()])).toEqual([]);
    const full = makeBook({
      subtitle: 'Sub',
      description: { en: 'English', my: 'မြန်မာ' },
      difficulty: 'beginner',
      author: 'Myo',
      volume: 1,
      edition: '1st Edition',
      pageCount: 120,
      lessonCount: 12,
      coverImage: '/covers/test-book.webp',
      previewUrl: DRIVE,
      downloadUrl: DRIVE,
      practicalZipUrl: 'https://github.com/example/repo/archive/main.zip',
      videoUrl: 'https://www.youtube.com/watch?v=abc',
      publishedAt: '2026-12-01',
      featured: true,
      learningObjectives: ['Understand classes'],
    });
    expect(validateCatalog([full], rawCategories)).toMatchObject({ errors: [], warnings: [] });
  });

  it('requires every field to be present', () => {
    const book = makeBook();
    delete book.downloadUrl;
    expectError(book, 'downloadUrl', 'missing field');
  });

  it('rejects unknown (misspelled) fields', () => {
    expectError(makeBook({ downloadURL: DRIVE }), 'downloadURL', 'unknown field');
  });

  it('rejects duplicate ids and slugs', () => {
    const errors = errorsFor([makeBook(), makeBook()]);
    expect(errors.some((e) => e.message.includes('duplicate id'))).toBe(true);
    expect(errors.some((e) => e.message.includes('duplicate slug'))).toBe(true);
  });

  it('requires kebab-case ids, slugs and tags', () => {
    expectError(makeBook({ slug: 'Test Book' }), 'slug', 'kebab-case');
    expectError(makeBook({ id: '' }), 'id');
    expectError(makeBook({ tags: ['Has Space'] }), 'tags[0]');
    expectError(makeBook({ tags: ['a', 'a'] }), 'tags', 'duplicates');
  });

  it('requires a category that exists', () => {
    expectError(makeBook({ category: 'cooking' }), 'category', 'not an id');
  });

  it('rejects empty strings — unknown text must be null', () => {
    expectError(makeBook({ subtitle: '' }), 'subtitle');
    expectError(makeBook({ description: { en: '', my: null } }), 'description.en');
    expectError(makeBook({ title: '   ' }), 'title');
  });

  it('checks enums', () => {
    expectError(makeBook({ difficulty: 'expert' }), 'difficulty');
    expectError(makeBook({ accessType: 'paid' }), 'accessType');
    expectError(makeBook({ status: 'draft' }), 'status');
    expectError(makeBook({ featured: 'yes' }), 'featured');
  });

  it('checks numbers are positive whole numbers', () => {
    expectError(makeBook({ pageCount: 0 }), 'pageCount');
    expectError(makeBook({ volume: 1.5 }), 'volume');
    expectError(makeBook({ lessonCount: '12' }), 'lessonCount');
  });

  it('checks real calendar dates', () => {
    expectError(makeBook({ publishedAt: '2026-02-30' }), 'publishedAt');
    expectError(makeBook({ publishedAt: '01/12/2026' }), 'publishedAt');
    expect(isValidIsoDate('2028-02-29')).toBe(true);
  });

  it('restricts cover images to public/covers', () => {
    expectError(makeBook({ coverImage: 'https://example.com/a.png' }), 'coverImage');
    expectError(makeBook({ coverImage: '/covers/../secret.png' }), 'coverImage');
    expectError(makeBook({ coverImage: '/covers/a.gif' }), 'coverImage');
  });

  it('only allows https links on allow-listed hosts', () => {
    expectError(makeBook({ downloadUrl: 'http://drive.google.com/file/d/x/view' }), 'downloadUrl', 'https');
    expectError(makeBook({ previewUrl: 'https://evil.example.com/book.pdf' }), 'previewUrl', 'not allowed');
    expectError(makeBook({ videoUrl: 'javascript:alert(1)' }), 'videoUrl');
    expectError(makeBook({ previewUrl: 'not a url' }), 'previewUrl', 'not a valid');
    expect(describeUrlProblem(DRIVE)).toBeNull();
  });

  it('never allows a download URL on a premium book', () => {
    expectError(makeBook({ accessType: 'premium', downloadUrl: DRIVE }), 'downloadUrl', 'premium');
    expectError(makeBook({ accessType: 'premium', practicalZipUrl: DRIVE }), 'practicalZipUrl', 'premium');
    expect(errorsFor([makeBook({ accessType: 'premium', previewUrl: DRIVE })])).toEqual([]);
  });

  it('never allows a download URL on a coming-soon book', () => {
    expectError(makeBook({ status: 'coming-soon', downloadUrl: DRIVE }), 'downloadUrl', 'coming-soon');
  });

  it('keeps valid books and drops only the invalid ones', () => {
    const result = validateCatalog([makeBook(), makeBook({ id: 'bad', slug: 'bad', category: 'nope' })], rawCategories);
    expect(result.books.map((b) => b.id)).toEqual(['test-book']);
    expect(result.errors).toHaveLength(1);
  });

  it('rejects a non-array root', () => {
    expect(validateCatalog({ books: [] }, rawCategories).errors[0]?.message).toContain('array');
  });
});

describe('category validation rules', () => {
  it('rejects unknown icons, duplicate ids and missing English labels', () => {
    const result = validateCatalog([], [
      { id: 'a', label: { en: 'A', my: null }, icon: 'rocket-ship' },
      { id: 'b', label: { en: 'B', my: null }, icon: 'code' },
      { id: 'b', label: { en: 'B2', my: null }, icon: 'code' },
      { id: 'c', label: { my: 'C' }, icon: 'code' },
    ]);
    const messages = result.errors.map((e) => `${e.path}: ${e.message}`);
    expect(messages.some((m) => m.includes('icon'))).toBe(true);
    expect(messages.some((m) => m.includes('duplicate id'))).toBe(true);
    expect(messages.some((m) => m.includes('label.en'))).toBe(true);
    expect(result.categories.map((c) => c.id)).toEqual(['b']);
  });

  it('drops books whose category is invalid', () => {
    const result = validateCatalog([makeBook({ category: 'a' })], [{ id: 'a', label: { en: 'A', my: null }, icon: 'nope' }]);
    expect(result.books).toEqual([]);
  });
});

describe('learning paths & courses', () => {
  const bookIds = new Set((rawBooks as Array<{ id: string }>).map((b) => b.id));

  it('accepts the real data files', () => {
    expect(validateLearningPaths(rawPaths, bookIds).errors).toEqual([]);
    expect(validateLearningPaths(rawPaths, bookIds).items.length).toBeGreaterThan(0);
    expect(validateCourses(rawCourses, bookIds).errors).toEqual([]);
  });

  const path = (o: Record<string, unknown> = {}) => ({
    id: 'p',
    title: { en: 'Path', my: null },
    description: { en: null, my: null },
    bookIds: ['sql-complete-handbook'],
    featured: false,
    ...o,
  });

  it('rejects unknown or duplicate book ids and empty paths', () => {
    const msgs = (o: Record<string, unknown>) => validateLearningPaths([path(o)], bookIds).errors.map((e) => `${e.path}: ${e.message}`);
    expect(msgs({ bookIds: ['nope'] }).join()).toContain('not a book id');
    expect(msgs({ bookIds: ['sql-complete-handbook', 'sql-complete-handbook'] }).join()).toContain('duplicates');
    expect(msgs({ bookIds: [] }).join()).toContain('at least 1');
    expect(msgs({ title: { en: '', my: null } }).join()).toContain('title.en');
    expect(msgs({ extra: 1 }).join()).toContain('unknown field');
  });

  const course = (o: Record<string, unknown> = {}) => ({
    id: 'c',
    title: 'Course',
    description: { en: null, my: null },
    platform: 'tiktok',
    url: 'https://www.tiktok.com/@myolearninglab/video/1',
    episodeCount: null,
    relatedBookIds: [],
    status: 'published',
    ...o,
  });

  it('validates courses', () => {
    const msgs = (o: Record<string, unknown>) => validateCourses([course(o)], bookIds).errors.map((e) => `${e.path}: ${e.message}`).join();
    expect(msgs({})).toBe('');
    expect(msgs({ platform: 'vimeo' })).toContain('platform');
    expect(msgs({ url: 'https://evil.example.com/v' })).toContain('not allowed');
    expect(msgs({ url: null })).toContain('published course needs a url');
    expect(msgs({ url: null, status: 'coming-soon' })).toBe('');
    expect(msgs({ episodeCount: 0 })).toContain('episodeCount');
    expect(msgs({ relatedBookIds: ['nope'] })).toContain('not a book id');
  });
});
