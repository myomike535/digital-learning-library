import { Link } from 'react-router';
import { ArrowRight, Clock, Route } from 'lucide-react';
import type { LearningPath } from '../../types/book';
import { formatVolumeEdition, getFeaturedPaths, getPathBooks } from '../../lib/catalog';
import { plural } from '../../lib/format';
import { Badge } from '../ui/Badge';
import { Section } from '../ui/Section';
import { buttonClasses } from '../ui/buttonStyles';

export function PathCard({ path }: { path: LearningPath }) {
  const steps = getPathBooks(path);
  const first = steps.find((b) => b.status === 'published') ?? steps[0];
  if (!first) return null;

  return (
    <article className="flex h-full flex-col rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <span className="grid size-10 place-items-center rounded-2xl bg-linear-to-br from-blue-600 to-violet-600 text-white">
          <Route aria-hidden="true" className="size-5" />
        </span>
        <span className="text-xs font-semibold text-muted">{plural(steps.length, 'book')}</span>
      </div>
      <h3 className="text-lg font-bold text-ink">{path.title.en}</h3>
      {path.title.my && path.title.my !== path.title.en && (
        <p lang="my" className="text-sm text-muted">
          {path.title.my}
        </p>
      )}
      {path.description.en && <p className="mt-2 text-sm text-muted">{path.description.en}</p>}

      <ol className="mt-5 flex flex-1 flex-col gap-2">
        {steps.map((book, i) => {
          const meta = formatVolumeEdition(book);
          return (
            <li key={book.id}>
              <Link
                to={`/books/${book.slug}`}
                className="group flex items-center gap-3 rounded-xl border border-transparent p-2 hover:border-line hover:bg-surface-2"
              >
                <span
                  aria-hidden="true"
                  className="grid size-7 shrink-0 place-items-center rounded-full border border-accent-blue/30 bg-accent-blue/10 text-xs font-bold text-accent-blue"
                >
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="sr-only">Step {i + 1}: </span>
                  <span className="block text-sm font-semibold text-ink group-hover:underline">{book.title}</span>
                  {meta && <span className="block text-xs text-muted">{meta}</span>}
                </span>
                {book.status === 'coming-soon' && (
                  <Badge tone="amber" className="shrink-0">
                    <Clock aria-hidden="true" className="size-3" />
                    Soon
                  </Badge>
                )}
              </Link>
            </li>
          );
        })}
      </ol>

      <Link to={`/books/${first.slug}`} className={buttonClasses('secondary', 'md', 'mt-5 self-start')}>
        Start with {first.title}
        <ArrowRight aria-hidden="true" className="size-4" />
      </Link>
    </article>
  );
}

export function LearningPaths() {
  const paths = getFeaturedPaths();
  if (paths.length === 0) return null;
  return (
    <Section
      id="learning-paths"
      eyebrow="Learning paths"
      title="Follow a path, book by book"
      description="Suggested reading orders that build on each other."
    >
      <ul role="list" className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {paths.map((path) => (
          <li key={path.id}>
            <PathCard path={path} />
          </li>
        ))}
      </ul>
    </Section>
  );
}
