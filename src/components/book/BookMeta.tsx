import type { ReactNode } from 'react';
import type { Book } from '../../types/book';
import { formatDate } from '../../lib/format';
import { getCategory } from '../../lib/catalog';
import { DIFFICULTY_OPTIONS } from '../../lib/query';

/** Definition list of the metadata we actually know — unknown fields are left out. */
export function BookMeta({ book }: { book: Book }) {
  const rows: Array<[string, ReactNode]> = [];
  const category = getCategory(book.category);
  if (category) rows.push(['Category', category.label.en]);
  if (book.difficulty) rows.push(['Level', DIFFICULTY_OPTIONS.find((d) => d.value === book.difficulty)?.label]);
  if (book.volume !== null) rows.push(['Volume', `VOL. ${String(book.volume).padStart(2, '0')}`]);
  if (book.edition) rows.push(['Edition', book.edition]);
  if (book.pageCount !== null) rows.push(['Pages', book.pageCount.toLocaleString('en')]);
  if (book.lessonCount !== null) rows.push(['Lessons', book.lessonCount.toLocaleString('en')]);
  if (book.author) rows.push(['Author', book.author]);
  const published = formatDate(book.publishedAt);
  if (published) rows.push([book.status === 'published' ? 'Published' : 'Planned', <time dateTime={book.publishedAt!}>{published}</time>]);
  // Access is only meaningful once the book is out (matches the cards and badges).
  if (book.status === 'published') rows.push(['Access', book.accessType === 'premium' ? 'Premium' : 'Free']);

  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
      {rows.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-xs font-semibold tracking-wide text-muted uppercase">{label}</dt>
          <dd className="mt-0.5 font-semibold break-words text-ink">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
