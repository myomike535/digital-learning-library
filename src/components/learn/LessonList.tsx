import { Link } from 'react-router';
import { CheckCircle2, Circle, Clock } from 'lucide-react';
import type { ReadingCourse } from '../../types/course';
import { getLessonMeta, lessonNumber, lessonPath } from '../../lib/courses';
import { cn } from '../../lib/cn';

interface LessonListProps {
  course: ReadingCourse;
  done: ReadonlySet<string>;
  /** Highlights the lesson being read (sidebar). */
  currentId?: string;
  /** "full" = overview page with summaries; "compact" = reader sidebar. */
  variant?: 'full' | 'compact';
  onNavigate?: () => void;
}

export function LessonList({ course, done, currentId, variant = 'full', onNavigate }: LessonListProps) {
  const compact = variant === 'compact';
  return (
    <ol className={cn('flex flex-col', compact ? 'gap-0.5' : 'gap-3')}>
      {course.lessons.map((lesson, i) => {
        const isDone = done.has(lesson.id);
        const current = lesson.id === currentId;
        const { minutes } = getLessonMeta(course.id, lesson.id);
        const Icon = isDone ? CheckCircle2 : Circle;
        return (
          <li key={lesson.id}>
            <Link
              to={lessonPath(course, lesson)}
              onClick={onNavigate}
              aria-current={current ? 'page' : undefined}
              className={cn(
                'group flex gap-3 rounded-xl motion-safe:transition-colors',
                compact
                  ? 'px-3 py-2 text-sm hover:bg-surface-2'
                  : 'border border-line bg-surface p-4 hover:border-accent-blue/40 hover:bg-surface-2',
                current && 'bg-surface-2 font-semibold text-ink ring-1 ring-accent-blue/30',
              )}
            >
              <Icon
                aria-hidden="true"
                className={cn('mt-0.5 size-5 shrink-0', isDone ? 'text-emerald-600 dark:text-emerald-400' : 'text-muted/60')}
              />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="flex items-baseline gap-2">
                  <span className="font-mono text-xs font-semibold text-accent-purple">{lessonNumber(i)}</span>
                  <span className={cn('text-ink', !compact && 'font-semibold')}>{lesson.title}</span>
                </span>
                {!compact && <span className="text-sm text-muted">{lesson.summary}</span>}
                {!compact && lesson.summaryMy && (
                  <span lang="my" className="text-sm text-muted">
                    {lesson.summaryMy}
                  </span>
                )}
              </span>
              <span className="flex shrink-0 items-center gap-1 self-start text-xs text-muted">
                <Clock aria-hidden="true" className="size-3.5" />
                {minutes} min
              </span>
              <span className="sr-only">{isDone ? '(completed)' : ''}</span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
