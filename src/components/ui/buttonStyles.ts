import { cn } from '../../lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

const base =
  'inline-flex items-center justify-center gap-2 rounded-xl font-semibold whitespace-nowrap ' +
  'motion-safe:transition-[background-color,border-color,color,box-shadow,transform] motion-safe:duration-200 ' +
  'disabled:pointer-events-none disabled:opacity-50';

const variants: Record<ButtonVariant, string> = {
  // blue-600 → violet-600 keeps white text above 4.5:1 contrast.
  primary:
    'bg-linear-to-r from-blue-600 to-violet-600 text-white shadow-lg shadow-violet-600/20 ' +
    'hover:from-blue-700 hover:to-violet-700 hover:shadow-violet-600/30',
  secondary: 'border border-line bg-surface text-ink hover:bg-surface-2 hover:border-accent-blue/40',
  ghost: 'text-muted hover:bg-surface-2 hover:text-ink',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'h-9 px-3 text-sm',
  md: 'h-11 px-4 text-sm',
  lg: 'h-12 px-6 text-base',
};

export function buttonClasses(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', extra?: string) {
  return cn(base, variants[variant], sizes[size], extra);
}
