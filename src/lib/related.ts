import type { Book } from '../types/book';

/**
 * Books related to `book`: same category scores 3, each shared tag scores 1.
 * Only books with a score > 0 are returned; published books before coming-soon,
 * then catalog order. The book itself is never included.
 */
export function getRelatedBooks(book: Book, list: readonly Book[], limit = 4): Book[] {
  const tags = new Set(book.tags);
  return list
    .map((candidate, index) => {
      const shared = candidate.tags.filter((t) => tags.has(t)).length;
      const score = (candidate.category === book.category ? 3 : 0) + shared;
      return { candidate, index, score };
    })
    .filter(({ candidate, score }) => candidate.id !== book.id && score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        Number(a.candidate.status !== 'published') - Number(b.candidate.status !== 'published') ||
        a.index - b.index,
    )
    .slice(0, limit)
    .map(({ candidate }) => candidate);
}
