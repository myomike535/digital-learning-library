import { useRef, type MouseEvent } from 'react';
import { Link } from 'react-router';
import { Clock, Crown, Download } from 'lucide-react';
import type { Book } from '../../types/book';
import { formatVolumeEdition, getCategory, getDownloadUrl } from '../../lib/catalog';
import { coverTransitionName, isPlainLeftClick } from '../../lib/motion';
import { Badge } from '../ui/Badge';
import { ExternalLink } from '../ui/ExternalLink';
import { buttonClasses } from '../ui/buttonStyles';
import { BookCover } from './BookCover';
import { CategoryIcon } from './CategoryIcon';
import { FavoriteButton } from './FavoriteButton';

interface BookCardProps {
  book: Book;
  priority?: boolean;
  headingLevel?: 'h3' | 'h4';
}

export function BookCard({ book, priority, headingLevel: Heading = 'h3' }: BookCardProps) {
  const category = getCategory(book.category);
  const volumeEdition = formatVolumeEdition(book);
  const downloadUrl = getDownloadUrl(book);
  const comingSoon = book.status === 'coming-soon';
  const coverRef = useRef<HTMLDivElement>(null);

  // Tag only the clicked card's cover, so the same book shown in two sections never
  // produces duplicate view-transition names. The detail page cover carries the same name.
  function tagCoverForTransition(e: MouseEvent) {
    const el = coverRef.current;
    if (!el || !isPlainLeftClick(e)) return;
    el.style.viewTransitionName = coverTransitionName(book.slug);
    window.setTimeout(() => {
      el.style.viewTransitionName = '';
    }, 1000);
  }

  return (
    <article
      className="group relative flex h-full flex-col rounded-2xl border border-line bg-surface p-3 shadow-sm
        has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-accent-cyan
        motion-safe:transition-[transform,box-shadow,border-color] motion-safe:duration-200
        hover:border-accent-blue/40 hover:shadow-xl hover:shadow-accent-purple/10 motion-safe:hover:-translate-y-0.5"
    >
      <div className="relative">
        <div ref={coverRef} className="relative overflow-hidden rounded-xl">
          <BookCover book={book} priority={priority} />
          {/* Light sweep on hover — decorative. */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 bg-linear-to-r from-transparent via-white/25 to-transparent opacity-0 group-hover:opacity-100 motion-safe:group-hover:animate-shine"
          />
        </div>
        <FavoriteButton book={book} className="absolute top-2 right-2" />
      </div>

      <div className="mt-3 flex flex-1 flex-col gap-1.5 px-0.5">
        {category && (
          <p className="flex items-center gap-1.5 text-xs font-medium text-muted">
            <CategoryIcon categoryId={book.category} className="size-3.5 text-accent-cyan" />
            {category.label.en}
          </p>
        )}
        <Heading className="text-base leading-snug font-bold text-ink">
          {/* Stretched link: the whole card is clickable, but only this element is focusable. */}
          <Link
            to={`/books/${book.slug}`}
            onClick={tagCoverForTransition}
            className="after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:outline-none"
          >
            {book.title}
          </Link>
        </Heading>
        {volumeEdition && <p className="text-xs font-semibold text-accent-purple">{volumeEdition}</p>}

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
          {/* Unreleased books show only their status; access type matters once published. */}
          {comingSoon ? (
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
          {downloadUrl && (
            <ExternalLink
              href={downloadUrl}
              className={buttonClasses('secondary', 'sm', 'relative z-10 ml-auto h-8')}
              aria-label={`Download ${book.title} (PDF, opens in new tab)`}
            >
              <Download aria-hidden="true" className="size-4" />
              PDF
            </ExternalLink>
          )}
        </div>
      </div>
    </article>
  );
}
