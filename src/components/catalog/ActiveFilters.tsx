import { X } from 'lucide-react';
import { getCategory } from '../../lib/catalog';
import { ACCESS_OPTIONS, DIFFICULTY_OPTIONS, STATUS_OPTIONS, type CatalogQuery } from '../../lib/query';

interface ActiveFiltersProps {
  query: CatalogQuery;
  onChange: (patch: Partial<CatalogQuery>) => void;
  onReset: () => void;
}

const labelOf = <T extends string>(options: ReadonlyArray<{ value: T; label: string }>, value: T) =>
  options.find((o) => o.value === value)?.label ?? value;

/** Removable chips for every active criterion + "Clear all". */
export function ActiveFilters({ query, onChange, onReset }: ActiveFiltersProps) {
  const chips: Array<{ key: string; label: string; remove: () => void }> = [];
  const q = query.q.trim();
  if (q) chips.push({ key: 'q', label: `“${q}”`, remove: () => onChange({ q: '' }) });
  if (query.category) {
    chips.push({ key: 'category', label: getCategory(query.category)?.label.en ?? query.category, remove: () => onChange({ category: null }) });
  }
  if (query.difficulty) chips.push({ key: 'difficulty', label: labelOf(DIFFICULTY_OPTIONS, query.difficulty), remove: () => onChange({ difficulty: null }) });
  if (query.access) chips.push({ key: 'access', label: labelOf(ACCESS_OPTIONS, query.access), remove: () => onChange({ access: null }) });
  if (query.status) chips.push({ key: 'status', label: labelOf(STATUS_OPTIONS, query.status), remove: () => onChange({ status: null }) });
  if (query.saved) chips.push({ key: 'saved', label: 'Saved only', remove: () => onChange({ saved: false }) });

  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Active filters" role="group">
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={chip.remove}
          aria-label={`Remove filter: ${chip.label}`}
          className="inline-flex h-8 items-center gap-1.5 rounded-full border border-accent-blue/30 bg-accent-blue/10 pr-2 pl-3 text-xs font-semibold text-accent-blue hover:bg-accent-blue/20"
        >
          {chip.label}
          <X aria-hidden="true" className="size-3.5" />
        </button>
      ))}
      {chips.length > 1 && (
        <button type="button" onClick={onReset} className="h-8 rounded-full px-2 text-xs font-semibold text-muted underline-offset-2 hover:text-ink hover:underline">
          Clear all
        </button>
      )}
    </div>
  );
}
