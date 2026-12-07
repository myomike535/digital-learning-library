import { cn } from '../../lib/cn';

interface ProgressMeterProps {
  value: number;
  max: number;
  /** Accessible name, e.g. "SQL Fundamentals progress". */
  label: string;
  className?: string;
}

/** Lessons completed out of total — a real progressbar for screen readers. */
export function ProgressMeter({ value, max, label, className }: ProgressMeterProps) {
  const percent = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={`${value} of ${max} lessons complete`}
      className={cn('h-2 w-full overflow-hidden rounded-full bg-surface-2', className)}
    >
      <div
        className="h-full rounded-full bg-linear-to-r from-brand-blue via-brand-purple to-brand-cyan motion-safe:transition-[width] motion-safe:duration-500"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
