import { Link } from 'react-router';
import { BookOpenText, Clock, ListChecks, PencilLine } from 'lucide-react';
import type { ReadingCourse } from '../../types/course';
import { courseMinutes } from '../../lib/courses';
import { useCourseProgress } from '../../hooks/useCourseProgress';
import { CategoryIcon } from '../book/CategoryIcon';
import { Badge } from '../ui/Badge';
import { ProgressMeter } from './ProgressMeter';

const LEVEL_LABEL = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' } as const;

export function ReadingCourseCard({ course }: { course: ReadingCourse }) {
  const progress = useCourseProgress(course);
  const minutes = courseMinutes(course);
  return (
    <article className="group relative flex h-full flex-col gap-4 rounded-2xl border border-line bg-surface p-5 shadow-sm hover:border-accent-blue/40 hover:shadow-xl hover:shadow-accent-purple/10 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-accent-cyan motion-safe:transition-[transform,box-shadow,border-color] motion-safe:duration-200 motion-safe:hover:-translate-y-0.5">
      <div className="flex items-start justify-between gap-3">
        <span className="grid size-12 place-items-center rounded-2xl bg-linear-to-br from-brand-blue to-brand-purple text-white shadow-lg shadow-brand-purple/20">
          <CategoryIcon categoryId={course.category} className="size-6" />
        </span>
        <div className="flex flex-wrap justify-end gap-2">
          {course.status === 'draft' && (
            <Badge tone="amber">
              <PencilLine aria-hidden="true" className="size-3" />
              Draft
            </Badge>
          )}
          <Badge tone="cyan">Free</Badge>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <h3 className="text-lg leading-snug font-bold text-ink">
          <Link
            to={`/courses/${course.id}`}
            className="after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:outline-none"
          >
            {course.title}
          </Link>
        </h3>
        {course.subtitle && <p className="text-sm text-muted">{course.subtitle}</p>}
      </div>

      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        <li className="flex items-center gap-1">
          <ListChecks aria-hidden="true" className="size-3.5" />
          {course.lessons.length} lessons
        </li>
        <li className="flex items-center gap-1">
          <Clock aria-hidden="true" className="size-3.5" />
          {minutes} min read
        </li>
        <li className="flex items-center gap-1">
          <BookOpenText aria-hidden="true" className="size-3.5" />
          {LEVEL_LABEL[course.level]}
        </li>
      </ul>

      <div className="mt-auto flex flex-col gap-2">
        {progress.started ? (
          <>
            <ProgressMeter value={progress.completedCount} max={course.lessons.length} label={`${course.title} progress`} />
            <p className="text-xs font-medium text-muted">
              {progress.finished ? 'Completed 🎉' : `${progress.completedCount} of ${course.lessons.length} lessons done`}
            </p>
          </>
        ) : (
          <p className="text-xs font-medium text-accent-blue">Start reading →</p>
        )}
      </div>
    </article>
  );
}
