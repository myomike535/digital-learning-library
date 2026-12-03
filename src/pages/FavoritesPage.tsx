import { Link } from 'react-router';
import { Heart, Library } from 'lucide-react';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useFavorites } from '../hooks/useFavorites';
import { books } from '../lib/catalog';
import { plural } from '../lib/format';
import { BookGrid } from '../components/book/BookGrid';
import { EmptyState } from '../components/catalog/EmptyState';
import { Container } from '../components/ui/Container';
import { buttonClasses } from '../components/ui/buttonStyles';

export default function FavoritesPage() {
  useDocumentMeta('Saved books', 'Books you saved in the Myo’ Learning Lab library.', { noindex: true });
  const { favoriteIds } = useFavorites();
  // Catalog order keeps the page stable as books are saved/removed.
  const saved = books.filter((b) => favoriteIds.has(b.id));

  return (
    <Container className="py-10 sm:py-14">
      <header className="mb-8 max-w-2xl">
        <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-[0.18em] text-accent-cyan uppercase">
          <Heart aria-hidden="true" className="size-3.5" />
          Saved
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Your saved books</h1>
        <p className="mt-2 text-muted">
          {saved.length > 0 ? `${plural(saved.length, 'book')} saved. ` : ''}
          Saved books are stored in this browser only — they don’t sync between devices.
        </p>
      </header>

      {saved.length > 0 ? (
        <BookGrid books={saved} priorityCount={4} />
      ) : (
        <EmptyState
          title="No saved books yet"
          description={
            <>
              Tap the <Heart aria-hidden="true" className="inline size-4 align-text-bottom" /> on any book to keep it here.
            </>
          }
          action={
            <Link to="/books" className={buttonClasses('primary', 'md')}>
              <Library aria-hidden="true" className="size-4" />
              Browse the library
            </Link>
          }
        />
      )}
    </Container>
  );
}
