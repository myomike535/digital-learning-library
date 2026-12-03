import { NavLink } from 'react-router';
import { Heart } from 'lucide-react';
import { useFavorites } from '../../hooks/useFavorites';
import { cn } from '../../lib/cn';

/** Header link to /favorites with the number of saved books. */
export function SavedLink({ onNavigate }: { onNavigate?: () => void }) {
  const { favoriteIds } = useFavorites();
  const count = favoriteIds.size;
  return (
    <NavLink
      to="/favorites"
      onClick={onNavigate}
      aria-label={count > 0 ? `Saved books (${count})` : 'Saved books'}
      title="Saved books"
      className={({ isActive }) =>
        cn(
          'relative grid size-10 place-items-center rounded-xl border border-line bg-surface hover:bg-surface-2 hover:text-ink',
          isActive ? 'text-rose-600 dark:text-rose-400' : 'text-muted',
        )
      }
    >
      <Heart aria-hidden="true" className={cn('size-5', count > 0 && 'fill-rose-500 text-rose-500')} />
      {count > 0 && (
        <span
          aria-hidden="true"
          className="absolute -top-1.5 -right-1.5 grid min-w-5 place-items-center rounded-full bg-rose-600 px-1 text-[11px] leading-5 font-bold text-white"
        >
          {count > 99 ? '99+' : count}
        </span>
      )}
    </NavLink>
  );
}
