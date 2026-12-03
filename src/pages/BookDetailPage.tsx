import { useParams } from 'react-router';
import { site } from '../config/site';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { books, formatVolumeEdition, getBookBySlug, getCategory } from '../lib/catalog';
import { getRelatedBooks } from '../lib/related';
import { bookUrl } from '../lib/share';
import type { Book } from '../types/book';
import { BookDetail } from '../components/book/BookDetail';
import NotFoundPage from './NotFoundPage';

/** Page description: the real description if we have one, otherwise a neutral factual line. */
function metaDescription(book: Book): string {
  if (book.description.en) return book.description.en;
  const parts = [book.title, formatVolumeEdition(book)].filter(Boolean).join(' — ');
  const category = getCategory(book.category)?.label.en;
  return `${parts}${category ? ` · ${category}` : ''} · ${site.name} digital library.`;
}

export default function BookDetailPage() {
  const { slug = '' } = useParams();
  const book = getBookBySlug(slug);
  useDocumentMeta(book ? book.title : 'Book not found', book ? metaDescription(book) : null);

  if (!book) return <NotFoundPage title="Book not found" />;

  return <BookDetail book={book} related={getRelatedBooks(book, books)} shareUrl={bookUrl(book.slug)} />;
}
