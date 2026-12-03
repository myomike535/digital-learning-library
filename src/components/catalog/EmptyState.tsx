import type { ReactNode } from 'react';
import { SearchX } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-surface/60 px-6 py-14 text-center">
      <span className="mb-4 grid size-14 place-items-center rounded-2xl bg-surface-2 text-accent-purple">
        <SearchX aria-hidden="true" className="size-7" />
      </span>
      <h2 className="text-lg font-bold text-ink">{title}</h2>
      {description && <div className="mt-1 max-w-md text-sm text-muted">{description}</div>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
