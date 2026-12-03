import { Link } from 'react-router';
import { ArrowRight, Crown, Star } from 'lucide-react';
import { formatVolumeEdition, getCategory, getFeaturedBooks } from '../../lib/catalog';
import { BookCover } from '../book/BookCover';
import { CategoryIcon } from '../book/CategoryIcon';
import { Badge } from '../ui/Badge';
import { Section } from '../ui/Section';
import { buttonClasses } from '../ui/buttonStyles';

export function FeaturedBooks() {
  const featured = getFeaturedBooks();
  if (featured.length === 0) return null;

  return (
    <Section id="featured" eyebrow="Featured" title="Start with these handbooks" action={{ to: '/books', label: 'Browse all books' }}>
      <ul role="list" className="grid gap-6 lg:grid-cols-2">
        {featured.map((book) => {
          const category = getCategory(book.category);
          const volumeEdition = formatVolumeEdition(book);
          const description = book.description.en;
          return (
            <li key={book.id}>
              <article className="relative grid h-full grid-cols-[7.5rem_1fr] gap-5 overflow-hidden rounded-3xl border border-line bg-surface p-4 shadow-sm sm:grid-cols-[10rem_1fr] sm:p-6">
                <div aria-hidden="true" className="pointer-events-none absolute -top-24 -right-24 size-64 rounded-full bg-accent-purple/10 blur-3xl" />
                <BookCover book={book} />
                <div className="relative flex min-w-0 flex-col">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="blue">
                      <Star aria-hidden="true" className="size-3" />
                      Featured
                    </Badge>
                    {book.accessType === 'premium' ? (
                      <Badge tone="purple">
                        <Crown aria-hidden="true" className="size-3" />
                        Premium
                      </Badge>
                    ) : (
                      <Badge tone="cyan">Free</Badge>
                    )}
                  </div>
                  <h3 className="mt-3 text-xl leading-snug font-bold text-ink sm:text-2xl">{book.title}</h3>
                  {volumeEdition && <p className="mt-1 text-sm font-semibold text-accent-purple">{volumeEdition}</p>}
                  {category && (
                    <p className="mt-2 flex items-center gap-1.5 text-sm text-muted">
                      <CategoryIcon categoryId={book.category} className="size-4 text-accent-cyan" />
                      {category.label.en}
                    </p>
                  )}
                  {description && <p className="mt-3 line-clamp-3 text-sm text-muted">{description}</p>}
                  <div className="mt-auto pt-5">
                    <Link to={`/books/${book.slug}`} className={buttonClasses('primary', 'md')}>
                      View book
                      <span className="sr-only">: {book.title}</span>
                      <ArrowRight aria-hidden="true" className="size-4" />
                    </Link>
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
