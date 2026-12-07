import { useState } from 'react';
import { Heart } from 'lucide-react';
import type { Book } from '../../types/book';
import { useFavorites } from '../../hooks/useFavorites';
import { cn } from '../../lib/cn';

interface FavoriteButtonProps {
  book: Pick<Book, 'id' | 'title'>;
  /** "icon" = round button over a cover; "full" = labelled button. */
  variant?: 'icon' | 'full';
  className?: string;
}

export function FavoriteButton({ book, variant = 'icon', className }: FavoriteButtonProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const active = isFavorite(book.id);
  // Pop only when the user saves — not when an already-saved book is rendered.
  const [pop, setPop] = useState(false);
  const label = active ? `Remove ${book.title} from saved books` : `Save ${book.title}`;

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={variant === 'icon' ? label : undefined}
      title={label}
      onClick={(e) => {
        // Cards are stretched links — don't let the click navigate.
        e.preventDefault();
        e.stopPropagation();
        setPop(!active);
        toggleFavorite(book.id);
      }}
      onAnimationEnd={() => setPop(false)}
      className={cn(
        // z-10 lifts it above the card's stretched link. The icon variant is positioned by the caller.
        'z-10 inline-flex items-center justify-center gap-2 motion-safe:transition-[background-color,color,transform] motion-safe:active:scale-90',
        variant === 'icon'
          ? 'size-9 rounded-full border border-white/15 bg-brand-navy/70 text-white backdrop-blur hover:bg-brand-navy/90'
          : 'relative h-11 rounded-xl border border-line bg-surface px-4 text-sm font-semibold text-ink hover:bg-surface-2',
        className,
      )}
    >
      <Heart
        aria-hidden="true"
        className={cn('size-[18px]', active && 'fill-rose-500 text-rose-500', pop && 'motion-safe:animate-heart-pop')}
      />
      {variant === 'full' && (active ? 'Saved' : 'Save')}
    </button>
  );
}
