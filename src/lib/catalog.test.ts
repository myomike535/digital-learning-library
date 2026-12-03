import { describe, expect, it } from 'vitest';
import type { Book } from '../types/book';
import {
  books,
  categories,
  formatVolumeEdition,
  getBookBySlug,
  getComingSoonBooks,
  getDownloadUrl,
  getPracticalZipUrl,
  getFeaturedBooks,
  getLatestBooks,
  getUsedCategories,
} from './catalog';

const base = books[0]!;
const make = (overrides: Partial<Book>): Book => ({ ...base, ...overrides });
const DRIVE = 'https://drive.google.com/file/d/1AbCdEfGhIjKlMnOp/view?usp=sharing';

describe('catalog data layer', () => {
  it('loads the validated catalog', () => {
    expect(books).toHaveLength(9);
    expect(categories.length).toBeGreaterThan(0);
    expect(Object.isFrozen(books)).toBe(true);
  });

  it('finds books by slug', () => {
    expect(getBookBySlug('sql-complete-handbook')?.title).toBe('SQL Complete Handbook');
    expect(getBookBySlug('nope')).toBeUndefined();
  });

  it('lists featured (published only) and coming-soon books', () => {
    expect(getFeaturedBooks().every((b) => b.featured && b.status === 'published')).toBe(true);
    expect(getFeaturedBooks([make({ id: 'x', featured: true, status: 'coming-soon' })])).toEqual([]);
    expect(getComingSoonBooks().map((b) => b.id)).toEqual(['oop-advanced-concepts-v2']);
  });

  it('only returns categories that have books', () => {
    expect(getUsedCategories([make({ category: 'database' })]).map((c) => c.id)).toEqual(['database']);
  });
});

describe('getLatestBooks', () => {
  it('sorts by publishedAt (newest first), undated last, later JSON entries first among undated', () => {
    const list = [
      make({ id: 'undated-1', publishedAt: null }),
      make({ id: 'old', publishedAt: '2025-01-10' }),
      make({ id: 'undated-2', publishedAt: null }),
      make({ id: 'new', publishedAt: '2026-11-30' }),
      make({ id: 'soon', status: 'coming-soon', publishedAt: '2027-01-01' }),
    ];
    expect(getLatestBooks(10, list).map((b) => b.id)).toEqual(['new', 'old', 'undated-2', 'undated-1']);
    expect(getLatestBooks(1, list).map((b) => b.id)).toEqual(['new']);
  });
});

describe('getDownloadUrl / getPracticalZipUrl', () => {
  it('returns a direct-download URL only for free, published books with a safe link', () => {
    expect(getDownloadUrl(make({ downloadUrl: DRIVE }))).toBe('https://drive.google.com/uc?export=download&id=1AbCdEfGhIjKlMnOp');
    expect(getDownloadUrl(make({ downloadUrl: null }))).toBeNull();
    expect(getDownloadUrl(make({ downloadUrl: DRIVE, accessType: 'premium' }))).toBeNull();
    expect(getDownloadUrl(make({ downloadUrl: DRIVE, status: 'coming-soon' }))).toBeNull();
    expect(getDownloadUrl(make({ downloadUrl: 'http://drive.google.com/x' }))).toBeNull();
  });

  it('applies the same rules to the practical ZIP', () => {
    const zip = 'https://github.com/user/repo/archive/main.zip';
    expect(getPracticalZipUrl(make({ practicalZipUrl: zip }))).toBe(zip);
    expect(getPracticalZipUrl(make({ practicalZipUrl: zip, accessType: 'premium' }))).toBeNull();
    expect(getPracticalZipUrl(make({ practicalZipUrl: 'https://evil.example.com/a.zip' }))).toBeNull();
  });
});

describe('formatVolumeEdition', () => {
  it('formats only the parts that exist', () => {
    expect(formatVolumeEdition(make({ volume: 1, edition: 'Illustrated Edition' }))).toBe('VOL. 01 · Illustrated Edition');
    expect(formatVolumeEdition(make({ volume: 2, edition: null }))).toBe('VOL. 02');
    expect(formatVolumeEdition(make({ volume: null, edition: null }))).toBeNull();
  });
});
