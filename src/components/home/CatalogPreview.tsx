import { useState } from 'react';
import { books, getUsedCategories } from '../../lib/catalog';
import { filterBooks } from '../../lib/query';
import { BookGrid } from '../book/BookGrid';
import { CategoryFilter } from '../catalog/CategoryFilter';
import { Section } from '../ui/Section';

export function CatalogPreview() {
  const [category, setCategory] = useState<string | null>(null);
  const visible = filterBooks(books, { category });

  return (
    <Section
      id="library"
      eyebrow="Catalog"
      title="Browse the library"
      description="IT handbooks with practical source code — pick a topic to narrow the list."
      action={{ to: '/books', label: 'Search & filter' }}
      className="bg-surface/40"
    >
      <CategoryFilter categories={getUsedCategories()} selected={category} onSelect={setCategory} className="mb-6" />
      <p aria-live="polite" className="sr-only">
        {visible.length} {visible.length === 1 ? 'book' : 'books'} shown
      </p>
      <BookGrid books={visible} />
    </Section>
  );
}
