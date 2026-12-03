import { useRef, type KeyboardEvent } from 'react';
import { LayoutGrid } from 'lucide-react';
import type { Category } from '../../types/book';
import { cn } from '../../lib/cn';
import { CategoryIcon } from '../book/CategoryIcon';

interface CategoryFilterProps {
  categories: readonly Category[];
  selected: string | null;
  onSelect: (categoryId: string | null) => void;
  className?: string;
}

/** Toggle-button chip group. Arrow keys move focus between chips. */
export function CategoryFilter({ categories, selected, onSelect, className }: CategoryFilterProps) {
  const groupRef = useRef<HTMLDivElement>(null);

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
    const buttons = Array.from(groupRef.current?.querySelectorAll<HTMLButtonElement>('button') ?? []);
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (index === -1) return;
    e.preventDefault();
    const last = buttons.length - 1;
    const next =
      e.key === 'Home' ? 0 : e.key === 'End' ? last : e.key === 'ArrowRight' ? (index === last ? 0 : index + 1) : index === 0 ? last : index - 1;
    buttons[next]?.focus();
  }

  const chip = (active: boolean) =>
    cn(
      'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium',
      'motion-safe:transition-colors motion-safe:duration-150',
      active
        ? 'border-transparent bg-linear-to-r from-blue-600 to-violet-600 text-white shadow-md shadow-violet-600/20'
        : 'border-line bg-surface text-muted hover:border-accent-blue/40 hover:text-ink',
    );

  return (
    <div
      ref={groupRef}
      role="group"
      aria-label="Filter by category"
      onKeyDown={handleKeyDown}
      className={cn('flex flex-wrap gap-2', className)}
    >
      <button type="button" aria-pressed={selected === null} onClick={() => onSelect(null)} className={chip(selected === null)}>
        <LayoutGrid aria-hidden="true" className="size-4" />
        All
      </button>
      {categories.map((c) => (
        <button
          key={c.id}
          type="button"
          aria-pressed={selected === c.id}
          onClick={() => onSelect(selected === c.id ? null : c.id)}
          className={chip(selected === c.id)}
        >
          <CategoryIcon categoryId={c.id} className="size-4" />
          {c.label.en}
        </button>
      ))}
    </div>
  );
}
