import type { Book } from '../../types/book';
import { BookGrid } from './BookGrid';

export function RelatedBooks({ books }: { books: readonly Book[] }) {
  if (books.length === 0) return null;
  return (
    <section aria-labelledby="related-title">
      <h2 id="related-title" className="mb-6 text-xl font-bold text-ink sm:text-2xl">
        Related books
      </h2>
      <BookGrid books={books} />
    </section>
  );
}
