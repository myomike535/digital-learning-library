import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { Container } from './Container';
import { cn } from '../../lib/cn';

interface SectionProps {
  id: string;
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  action?: { to: string; label: string };
  children: ReactNode;
  className?: string;
}

/** Page section with an accessible heading (`aria-labelledby`) and optional "view all" link. */
export function Section({ id, eyebrow, title, description, action, children, className }: SectionProps) {
  const headingId = `${id}-title`;
  return (
    <section id={id} aria-labelledby={headingId} className={cn('py-12 sm:py-16', className)}>
      <Container>
        <div className="reveal mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            {eyebrow && (
              <p className="mb-2 text-xs font-semibold tracking-[0.18em] text-accent-cyan uppercase">{eyebrow}</p>
            )}
            <h2 id={headingId} className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {title}
            </h2>
            {description && <div className="mt-2 text-muted">{description}</div>}
          </div>
          {action && (
            <Link
              to={action.to}
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-accent-blue hover:underline"
            >
              {action.label}
              <ArrowRight
                aria-hidden="true"
                className="size-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
              />
            </Link>
          )}
        </div>
        {children}
      </Container>
    </section>
  );
}
