import { useId, useState } from 'react';
import { BadgeCheck, Gauge, Heart, Lock, SlidersHorizontal } from 'lucide-react';
import type { Book } from '../../types/book';
import { cn } from '../../lib/cn';
import {
  ACCESS_OPTIONS,
  countActiveFilters,
  DIFFICULTY_OPTIONS,
  STATUS_OPTIONS,
  type CatalogQuery,
} from '../../lib/query';
import { SelectField, type SelectOption } from '../ui/SelectField';
import { SortDropdown } from './SortDropdown';

interface FilterPanelProps {
  books: readonly Book[];
  query: CatalogQuery;
  onChange: (patch: Partial<CatalogQuery>) => void;
  savedCount: number;
}

const ALL = '';

/** Options with the number of matching books; empty options are disabled unless currently selected. */
function withCounts<T extends string>(
  options: ReadonlyArray<{ value: T; label: string }>,
  count: (value: T) => number,
  selected: T | null,
  allLabel: string,
): SelectOption[] {
  return [
    { value: ALL, label: allLabel },
    ...options.map((o) => {
      const n = count(o.value);
      return { value: o.value, label: `${o.label} (${n})`, disabled: n === 0 && selected !== o.value };
    }),
  ];
}

export function FilterPanel({ books, query, onChange, savedCount }: FilterPanelProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const active = countActiveFilters(query) - (query.category ? 1 : 0); // category has its own chips

  const difficultyOptions = withCounts(DIFFICULTY_OPTIONS, (v) => books.filter((b) => b.difficulty === v).length, query.difficulty, 'Any level');
  const accessOptions = withCounts(ACCESS_OPTIONS, (v) => books.filter((b) => b.accessType === v).length, query.access, 'Free & premium');
  const statusOptions = withCounts(STATUS_OPTIONS, (v) => books.filter((b) => b.status === v).length, query.status, 'All books');

  return (
    // One DOM tree for all sizes; `order` places the panel below (mobile) or between (desktop).
    <div className="flex flex-wrap items-end gap-3">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="order-1 inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-surface px-3.5 text-sm font-semibold text-ink hover:bg-surface-2 md:hidden"
      >
          <SlidersHorizontal aria-hidden="true" className="size-4" />
          Filters
          {active > 0 && (
            <span className="grid min-w-5 place-items-center rounded-full bg-accent-blue px-1.5 text-xs text-white dark:text-brand-navy">
              {active}
              <span className="sr-only"> active</span>
            </span>
          )}
      </button>

      <SortDropdown value={query.sort} onChange={(sort) => onChange({ sort })} className="order-2 ml-auto w-44 md:order-3" />

      <div
        id={panelId}
        className={cn(
          'order-3 grid w-full grid-cols-1 gap-3 rounded-2xl border border-line bg-surface/60 p-4 sm:grid-cols-2',
          'md:order-2 md:flex md:w-auto md:flex-1 md:flex-wrap md:items-end md:border-0 md:bg-transparent md:p-0',
          !open && 'max-md:hidden',
        )}
      >
        <SelectField
          label="Difficulty"
          icon={<Gauge aria-hidden="true" className="size-3.5" />}
          value={query.difficulty ?? ALL}
          options={difficultyOptions}
          onChange={(v) => onChange({ difficulty: (v || null) as CatalogQuery['difficulty'] })}
          className="md:w-44"
        />
        <SelectField
          label="Access"
          icon={<Lock aria-hidden="true" className="size-3.5" />}
          value={query.access ?? ALL}
          options={accessOptions}
          onChange={(v) => onChange({ access: (v || null) as CatalogQuery['access'] })}
          className="md:w-44"
        />
        <SelectField
          label="Availability"
          icon={<BadgeCheck aria-hidden="true" className="size-3.5" />}
          value={query.status ?? ALL}
          options={statusOptions}
          onChange={(v) => onChange({ status: (v || null) as CatalogQuery['status'] })}
          className="md:w-44"
        />
        <button
          type="button"
          aria-pressed={query.saved}
          onClick={() => onChange({ saved: !query.saved })}
          className={cn(
            'inline-flex h-10 items-center justify-center gap-2 self-end rounded-xl border px-3.5 text-sm font-semibold',
            query.saved
              ? 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300'
              : 'border-line bg-surface text-ink hover:bg-surface-2',
          )}
        >
          <Heart aria-hidden="true" className={cn('size-4', query.saved && 'fill-current')} />
          Saved only
          <span className="text-muted">({savedCount})</span>
        </button>
      </div>
    </div>
  );
}
