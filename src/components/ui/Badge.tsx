import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

export type BadgeTone = 'neutral' | 'blue' | 'purple' | 'cyan' | 'amber';

const tones: Record<BadgeTone, string> = {
  neutral: 'border-line bg-surface-2 text-muted',
  blue: 'border-accent-blue/30 bg-accent-blue/10 text-accent-blue',
  purple: 'border-accent-purple/30 bg-accent-purple/10 text-accent-purple',
  cyan: 'border-accent-cyan/30 bg-accent-cyan/10 text-accent-cyan',
  amber:
    'border-amber-600/30 bg-amber-500/10 text-amber-800 dark:border-amber-300/30 dark:text-amber-200',
};

export function Badge({ tone = 'neutral', children, className }: { tone?: BadgeTone; children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
