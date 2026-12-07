import { useMemo, useState } from 'react';
import { Heart, RotateCcw } from 'lucide-react';
import { useCatalogQuery } from '../hooks/useCatalogQuery';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useFavorites } from '../hooks/useFavorites';
import { books, getUsedCategories } from '../lib/catalog';
import { applyQuery, isDefaultQuery } from '../lib/query';
import { BookGrid } from '../components/book/BookGrid';
import { ActiveFilters } from '../components/catalog/ActiveFilters';
import { CategoryFilter } from '../components/catalog/CategoryFilter';
import { EmptyState } from '../components/catalog/EmptyState';
import { FilterPanel } from '../components/catalog/FilterPanel';
import { SearchBar } from '../components/catalog/SearchBar';
import { Container } from '../components/ui/Container';
import { buttonClasses } from '../components/ui/buttonStyles';

export default function CatalogPage() {
  useDocumentMeta('Library', 'Search and browse every handbook in the Myo’ Learning Lab digital library.');
  const { query, update, reset } = useCatalogQuery();
  const { favoriteIds } = useFavorites();

  // URL updates run as React transitions (and wait for page View Transitions), so the box keeps
  // its own draft while the URL catches up — otherwise fast typing loses keystrokes.
  // Once the URL matches, the URL is the source of truth again (Reset, chips and links clear it).
  const [draft, setDraft] = useState<string | null>(null);
  if (draft !== null && draft === query.q) setDraft(null);
  const searchText = draft ?? query.q;

  const results = useMemo(() => applyQuery(books, query, favoriteIds), [query, favoriteIds]);
  const filtered = !isDefaultQuery({ ...query, sort: 'newest' });
  const noSavedBooks = query.saved && favoriteIds.size === 0;

  const resetButton = (
    <button type="button" onClick={reset} className={buttonClasses('secondary', 'md')}>
      <RotateCcw aria-hidden="true" className="size-4" />
      Reset filters
    </button>
  );

  return (
    <Container className="py-10 sm:py-14">
      <header className="mb-8 max-w-2xl">
        <p className="mb-2 text-xs font-semibold tracking-[0.18em] text-accent-cyan uppercase">Catalog</p>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">The library</h1>
        <p className="mt-2 text-muted">Search by title, description or tag, then narrow the list with filters.</p>
      </header>

      <div className="mb-5 flex flex-col gap-4">
        <SearchBar
          value={searchText}
          onChange={(q) => {
            setDraft(q);
            update({ q });
          }}
          shortcut className="max-w-xl" />
        <CategoryFilter categories={getUsedCategories()} selected={query.category} onSelect={(category) => update({ category })} />
        <FilterPanel books={books} query={query} onChange={update} savedCount={favoriteIds.size} />
        <ActiveFilters query={query} onChange={update} onReset={reset} />
      </div>

      <div className="mb-4 flex min-h-9 items-center justify-between gap-4 border-t border-line pt-4">
        <p aria-live="polite" className="text-sm text-muted">
          <span className="font-semibold text-ink">{results.length}</span> {results.length === 1 ? 'book' : 'books'}
          {filtered && ` of ${books.length}`}
        </p>
      </div>

      {results.length > 0 ? (
        <BookGrid books={results} priorityCount={4} />
      ) : noSavedBooks ? (
        <EmptyState
          title="No saved books yet"
          description={
            <>
              Tap the <Heart aria-hidden="true" className="inline size-4 align-text-bottom" /> on any book to save it here. Saved books stay in this browser.
            </>
          }
          action={
            <button type="button" onClick={() => update({ saved: false })} className={buttonClasses('secondary', 'md')}>
              Show all books
            </button>
          }
        />
      ) : (
        <EmptyState
          title="No books match your search"
          description="Try a different keyword, or remove a filter."
          action={resetButton}
        />
      )}
    </Container>
  );
}
