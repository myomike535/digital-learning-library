import { useId } from 'react';
import { cn } from '../../lib/cn';

/** Open-book logo mark (same artwork as public/favicon.svg). Decorative. */
export function BrandMark({ className }: { className?: string }) {
  const gradientId = useId();
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={cn('size-9 shrink-0', className)}>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3b82f6" />
          <stop offset=".55" stopColor="#a855f7" />
          <stop offset="1" stopColor="#22d3ee" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="#0b1220" />
      <path d="M16 18c6-2 11-1 16 3v27c-5-4-10-5-16-3z" fill={`url(#${gradientId})`} />
      <path d="M48 18c-6-2-11-1-16 3v27c5-4 10-5 16-3z" fill={`url(#${gradientId})`} opacity=".7" />
    </svg>
  );
}
