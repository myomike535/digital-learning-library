import { Clock } from 'lucide-react';
import { site } from '../../config/site';
import { formatVolumeEdition, getCategory, getComingSoonBooks } from '../../lib/catalog';
import { BookCover } from '../book/BookCover';
import { TikTokIcon } from '../brand/SocialIcons';
import { Badge } from '../ui/Badge';
import { ExternalLink } from '../ui/ExternalLink';
import { Section } from '../ui/Section';
import { buttonClasses } from '../ui/buttonStyles';

export function ComingSoon() {
  const upcoming = getComingSoonBooks();
  if (upcoming.length === 0) return null;

  return (
    <Section id="coming-soon" eyebrow="On the way" title="Coming soon">
      <ul role="list" className="grid gap-6 md:grid-cols-2">
        {upcoming.map((book) => {
          const volumeEdition = formatVolumeEdition(book);
          return (
            <li key={book.id}>
              <article className="relative grid grid-cols-[6.5rem_1fr] items-center gap-5 overflow-hidden rounded-3xl border border-dashed border-accent-purple/40 bg-surface p-4 sm:grid-cols-[8rem_1fr] sm:p-6">
                <BookCover book={book} className="opacity-90" />
                <div className="min-w-0">
                  <Badge tone="amber">
                    <Clock aria-hidden="true" className="size-3" />
                    Coming Soon
                  </Badge>
                  <h3 className="mt-3 text-lg leading-snug font-bold text-ink sm:text-xl">{book.title}</h3>
                  {volumeEdition && <p className="mt-1 text-sm font-semibold text-accent-purple">{volumeEdition}</p>}
                  <p className="mt-1 text-sm text-muted">{getCategory(book.category)?.label.en}</p>
                  {site.social.tiktok && (
                    <ExternalLink href={site.social.tiktok} className={buttonClasses('secondary', 'sm', 'mt-4')}>
                      <TikTokIcon className="size-4" />
                      Follow for release updates
                      <span className="sr-only">(TikTok, opens in new tab)</span>
                    </ExternalLink>
                  )}
                </div>
              </article>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
