import { useParams } from 'react-router';
import { site } from '../config/site';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { books, getBookBySlug, getCategory } from '../lib/catalog';
import { getRelatedBooks } from '../lib/related';
import { bookDescription } from '../lib/seo';
import { bookUrl } from '../lib/share';
import { BookDetail } from '../components/book/BookDetail';
import NotFoundPage from './NotFoundPage';

export default function BookDetailPage() {
  const { slug = '' } = useParams();
  const book = getBookBySlug(slug);
  useDocumentMeta(
    book ? book.title : 'Book not found',
    book ? bookDescription(book, getCategory(book.category)?.label.en, site.name) : null,
    book ? { type: 'book', image: book.coverImage } : { noindex: true },
  );

  if (!book) return <NotFoundPage title="Book not found" />;

  return <BookDetail book={book} related={getRelatedBooks(book, books)} shareUrl={bookUrl(book.slug)} />;
}
