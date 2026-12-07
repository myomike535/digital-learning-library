import type { CSSProperties } from 'react';
import type { Book } from '../../types/book';
import { cn } from '../../lib/cn';
import { BookCard } from './BookCard';

interface BookGridProps {
  books: readonly Book[];
  /** Number of leading covers to load eagerly (above the fold). */
  priorityCount?: number;
  className?: string;
}

export function BookGrid({ books, priorityCount = 0, className }: BookGridProps) {
  return (
    <ul
      role="list"
      className={cn('grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4', className)}
    >
      {books.map((book, i) => (
        // Scroll reveal; --stagger offsets neighbours so a row arrives card by card.
        <li key={book.id} className="reveal" style={{ '--stagger': i % 4 } as CSSProperties}>
          <BookCard book={book} priority={i < priorityCount} />
        </li>
      ))}
    </ul>
  );
}
