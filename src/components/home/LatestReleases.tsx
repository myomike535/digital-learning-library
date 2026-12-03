import { getLatestBooks } from '../../lib/catalog';
import { BookGrid } from '../book/BookGrid';
import { Section } from '../ui/Section';

export function LatestReleases() {
  const latest = getLatestBooks(4);
  if (latest.length === 0) return null;
  return (
    <Section id="latest" eyebrow="New" title="New releases" action={{ to: '/books', label: 'See the full library' }}>
      <BookGrid books={latest} />
    </Section>
  );
}
