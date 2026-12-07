import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Sparkles } from 'lucide-react';
import { site } from '../../config/site';
import { books, getComingSoonBooks, getFeaturedBooks, getUsedCategories, isPublished } from '../../lib/catalog';
import { BookCover } from '../book/BookCover';
import { CategoryFilter } from '../catalog/CategoryFilter';
import { SearchBar } from '../catalog/SearchBar';
import { Container } from '../ui/Container';

export function Hero() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const usedCategories = getUsedCategories();

  // Real counts computed from the catalog — never hard-coded numbers.
  const publishedCount = books.filter(isPublished).length;
  const comingSoonCount = getComingSoonBooks().length;
  const showcase = [...getFeaturedBooks(), ...books.filter((b) => !b.featured && isPublished(b))].slice(0, 3);

  function search(value: string) {
    navigate(value ? `/books?q=${encodeURIComponent(value)}` : '/books');
  }

  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      {/* Decorative background: soft colour fields + faint grid. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-40 -left-32 size-[34rem] rounded-full bg-brand-blue/25 blur-3xl will-change-transform motion-safe:animate-drift-a dark:bg-brand-blue/20" />
        <div className="absolute -top-20 right-[-10rem] size-[30rem] rounded-full bg-brand-purple/20 blur-3xl will-change-transform motion-safe:animate-drift-b" />
        <div className="absolute bottom-[-12rem] left-1/3 size-[26rem] rounded-full bg-brand-cyan/15 blur-3xl will-change-transform motion-safe:animate-drift-c" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--line)_1px,transparent_1px),linear-gradient(to_bottom,var(--line)_1px,transparent_1px)] bg-size-[48px_48px] mask-[radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
      </div>

      <Container className="grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.25fr_1fr] lg:py-24">
        <div className="motion-safe:animate-fade-up">
          <p className="glass mb-5 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold text-accent-cyan">
            <Sparkles aria-hidden="true" className="size-3.5" />
            {site.name} · Digital Learning Library
          </p>
          <h1 id="hero-title" className="text-4xl leading-[1.08] font-extrabold tracking-tight text-ink sm:text-5xl lg:text-6xl">
            One Library.
            <br />
            <span className="text-gradient">Unlimited Learning.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted">{site.description}</p>
          <p lang="my" className="mt-1 max-w-xl text-muted">
            {site.descriptionMy}
          </p>

          <SearchBar value={q} onChange={setQ} onSubmit={search} size="lg" shortcut className="mt-8 max-w-xl" />

          <CategoryFilter
            categories={usedCategories}
            selected={null}
            onSelect={(id) => navigate(id ? `/books?category=${encodeURIComponent(id)}` : '/books')}
            className="mt-5 max-w-2xl"
          />

          <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-sm">
            {[
              { label: 'handbooks available', value: publishedCount },
              { label: 'coming soon', value: comingSoonCount },
              { label: 'topics', value: usedCategories.length },
            ]
              .filter((stat) => stat.value > 0)
              .map((stat) => (
                <div key={stat.label} className="flex items-baseline gap-2">
                  <dt className="order-2 text-muted">{stat.label}</dt>
                  <dd className="order-1 text-2xl font-extrabold text-ink">{stat.value}</dd>
                </div>
              ))}
          </dl>
        </div>

        {/* Fanned cover stack — decorative, the same books appear in sections below. */}
        <div
          aria-hidden="true"
          className="relative mx-auto hidden h-[26rem] w-full max-w-md [animation-delay:150ms] motion-safe:animate-fade-up sm:block"
        >
          {showcase.map((book, i) => (
            <div
              key={book.id}
              className="absolute top-1/2 left-1/2 w-52 lg:w-56"
              style={{
                transform: `translate(-50%, -50%) translateX(${(i - 1) * 34}%) rotate(${(i - 1) * 8}deg)`,
                zIndex: i === 1 ? 3 : 2 - Math.abs(i - 1),
              }}
            >
              <BookCover book={book} priority className="shadow-2xl shadow-brand-navy/40" />
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
