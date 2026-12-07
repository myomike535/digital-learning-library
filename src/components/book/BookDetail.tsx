import { Link } from 'react-router';
import { CheckCircle2, ChevronRight, Clock, Crown, Tag } from 'lucide-react';
import type { Book } from '../../types/book';
import type { SiteConfig } from '../../config/site';
import { formatVolumeEdition, getCategory } from '../../lib/catalog';
import { coverTransitionName } from '../../lib/motion';
import { Badge } from '../ui/Badge';
import { Container } from '../ui/Container';
import { BookActions } from './BookActions';
import { BookCover } from './BookCover';
import { BookMeta } from './BookMeta';
import { PdfPreview } from './PdfPreview';
import { RelatedBooks } from './RelatedBooks';

interface BookDetailProps {
  book: Book;
  related: readonly Book[];
  shareUrl: string;
  contact?: SiteConfig['contact'];
}

/** Presentational book page — all data comes in through props (easy to test). */
export function BookDetail({ book, related, shareUrl, contact }: BookDetailProps) {
  const category = getCategory(book.category);
  const volumeEdition = formatVolumeEdition(book);
  const hasDescription = Boolean(book.description.en || book.description.my);

  return (
    <Container className="py-8 sm:py-12">
      <nav aria-label="Breadcrumb" className="mb-8">
        <ol className="flex flex-wrap items-center gap-1 text-sm text-muted">
          <li>
            <Link to="/books" className="rounded font-medium hover:text-ink hover:underline">
              Library
            </Link>
          </li>
          {category && (
            <li className="flex items-center gap-1">
              <ChevronRight aria-hidden="true" className="size-4" />
              <Link to={`/books?category=${encodeURIComponent(category.id)}`} className="rounded font-medium hover:text-ink hover:underline">
                {category.label.en}
              </Link>
            </li>
          )}
          <li className="flex min-w-0 items-center gap-1">
            <ChevronRight aria-hidden="true" className="size-4" />
            <span aria-current="page" className="truncate font-semibold text-ink">
              {book.title}
            </span>
          </li>
        </ol>
      </nav>

      <article className="grid gap-10 lg:grid-cols-[minmax(0,22rem)_1fr] lg:gap-14">
        <div className="mx-auto w-full max-w-72 lg:sticky lg:top-24 lg:max-w-none lg:self-start">
          {/* Same name as the clicked card's cover, so the cover glides into place. */}
          <BookCover
            style={{ viewTransitionName: coverTransitionName(book.slug) }} book={book} priority className="shadow-2xl shadow-accent-purple/15" />
        </div>

        <div className="flex min-w-0 flex-col gap-8">
          <header>
            <div className="flex flex-wrap gap-2">
              {book.status === 'coming-soon' ? (
                <Badge tone="amber">
                  <Clock aria-hidden="true" className="size-3" />
                  Coming Soon
                </Badge>
              ) : book.accessType === 'premium' ? (
                <Badge tone="purple">
                  <Crown aria-hidden="true" className="size-3" />
                  Premium
                </Badge>
              ) : (
                <Badge tone="cyan">Free</Badge>
              )}
            </div>
            <h1 className="mt-4 text-3xl leading-tight font-extrabold tracking-tight text-balance text-ink sm:text-4xl lg:text-5xl">
              {book.title}
            </h1>
            {book.subtitle && <p className="mt-3 text-lg text-muted sm:text-xl">{book.subtitle}</p>}
            {volumeEdition && <p className="mt-3 text-lg font-semibold text-accent-purple">{volumeEdition}</p>}
          </header>

          <div className="max-w-3xl space-y-3">
            {book.description.en && <p className="text-lg text-ink">{book.description.en}</p>}
            {book.description.my && (
              <p lang="my" className="text-ink">
                {book.description.my}
              </p>
            )}
            {!hasDescription && <p className="text-muted italic">A description for this book hasn’t been added yet.</p>}
          </div>

          <BookActions book={book} shareUrl={shareUrl} contact={contact} />

          <section aria-labelledby="details-title">
            <h2 id="details-title" className="mb-4 text-xl font-bold text-ink">
              Details
            </h2>
            <BookMeta book={book} />
          </section>

          {book.learningObjectives.length > 0 && (
            <section aria-labelledby="objectives-title">
              <h2 id="objectives-title" className="mb-4 text-xl font-bold text-ink">
                What you’ll learn
              </h2>
              <ul className="grid gap-3 sm:grid-cols-2">
                {book.learningObjectives.map((objective) => (
                  <li key={objective} className="flex gap-3 rounded-2xl border border-line bg-surface p-4 text-ink">
                    <CheckCircle2 aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-accent-cyan" />
                    <span>{objective}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {book.tags.length > 0 && (
            <section aria-labelledby="tags-title">
              <h2 id="tags-title" className="sr-only">
                Tags
              </h2>
              <ul className="flex flex-wrap gap-2">
                {book.tags.map((tag) => (
                  <li key={tag}>
                    <Link
                      to={`/books?q=${encodeURIComponent(tag)}`}
                      className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-muted hover:border-accent-blue/40 hover:text-ink"
                    >
                      <Tag aria-hidden="true" className="size-3" />
                      {tag}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </article>

      <div className="mt-16 flex flex-col gap-16">
        <PdfPreview url={book.previewUrl} title={book.title} />
        <RelatedBooks books={related} />
      </div>
    </Container>
  );
}
