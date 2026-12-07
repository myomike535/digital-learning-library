import { useState, type CSSProperties } from 'react';
import type { Book } from '../../types/book';
import { formatVolumeEdition } from '../../lib/catalog';
import { cn } from '../../lib/cn';
import { CategoryIcon } from './CategoryIcon';

// Dark gradients per category for generated covers (white text stays ≥ 7:1).
const COVER_GRADIENTS: Record<string, string> = {
  oop: 'linear-gradient(150deg, #1e3a8a 0%, #4c1d95 60%, #0b1220 100%)',
  api: 'linear-gradient(150deg, #155e75 0%, #1e3a8a 55%, #0b1220 100%)',
  database: 'linear-gradient(150deg, #1e40af 0%, #0e7490 55%, #0b1220 100%)',
  frontend: 'linear-gradient(150deg, #0e7490 0%, #6d28d9 60%, #0b1220 100%)',
  mobile: 'linear-gradient(150deg, #6d28d9 0%, #1d4ed8 60%, #0b1220 100%)',
  devops: 'linear-gradient(150deg, #312e81 0%, #155e75 60%, #0b1220 100%)',
  'ai-assisted-dev': 'linear-gradient(150deg, #7e22ce 0%, #1e3a8a 55%, #0b1220 100%)',
};
const DEFAULT_GRADIENT = 'linear-gradient(150deg, #1e3a8a 0%, #6d28d9 60%, #0b1220 100%)';

interface BookCoverProps {
  book: Book;
  /** Above-the-fold covers load eagerly; everything else is lazy. */
  priority?: boolean;
  className?: string;
  style?: CSSProperties;
}

/** Real cover image when available; otherwise (or if it fails to load) a generated cover. */
export function BookCover({ book, priority = false, className, style }: BookCoverProps) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(book.coverImage) && !failed;
  const volumeEdition = formatVolumeEdition(book);

  return (
    <div
      className={cn(
        'relative aspect-3/4 w-full overflow-hidden rounded-xl bg-brand-navy shadow-md ring-1 ring-black/5 @container',
        className,
      )}
      style={style}
    >
      {showImage ? (
        <img
          src={book.coverImage ?? undefined}
          alt={`Cover of ${book.title}`}
          width={600}
          height={800}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setFailed(true)}
          className="size-full object-cover"
        />
      ) : (
        <div
          role="img"
          aria-label={`Cover of ${book.title}`}
          className="flex size-full flex-col justify-between p-[8cqw] text-white"
          style={{ backgroundImage: COVER_GRADIENTS[book.category] ?? DEFAULT_GRADIENT }}
        >
          <div aria-hidden="true" className="pointer-events-none absolute -top-[20cqw] -right-[20cqw] size-[70cqw] rounded-full bg-brand-cyan/20 blur-2xl" />
          <p className="relative text-[5cqw] font-semibold tracking-[0.2em] text-white/80 uppercase">Myo’ Learning Lab</p>
          <div className="relative">
            <CategoryIcon categoryId={book.category} className="mb-[4cqw] size-[13cqw] text-brand-cyan" />
            <p className="text-[10.5cqw] leading-[1.15] font-extrabold text-balance">{book.title}</p>
            {volumeEdition && <p className="mt-[3cqw] text-[5.5cqw] font-semibold text-white/85">{volumeEdition}</p>}
          </div>
          <div aria-hidden="true" className="relative h-[1.2cqw] w-[30cqw] rounded-full bg-linear-to-r from-brand-blue via-brand-purple to-brand-cyan" />
        </div>
      )}
    </div>
  );
}
