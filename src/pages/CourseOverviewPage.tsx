import { Link, useParams } from 'react-router';
import { ArrowRight, BookOpenText, CheckCircle2, ChevronRight, Clock, Languages, ListChecks, PencilLine, RotateCcw } from 'lucide-react';
import type { ReadingCourse } from '../types/course';
import { useCourseProgress } from '../hooks/useCourseProgress';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { books } from '../lib/catalog';
import { courseMinutes, getReadingCourse, lessonPath } from '../lib/courses';
import { BookCover } from '../components/book/BookCover';
import { LessonList } from '../components/learn/LessonList';
import { ProgressMeter } from '../components/learn/ProgressMeter';
import { Badge } from '../components/ui/Badge';
import { Container } from '../components/ui/Container';
import { buttonClasses } from '../components/ui/buttonStyles';
import NotFoundPage from './NotFoundPage';

const LEVEL_LABEL = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' } as const;

export default function CourseOverviewPage() {
  const { courseId } = useParams();
  const course = getReadingCourse(courseId);
  if (!course) return <NotFoundPage title="Course not found" />;
  return <CourseOverview course={course} />;
}

function CourseOverview({ course }: { course: ReadingCourse }) {
  useDocumentMeta(course.title, course.description.en, { noindex: course.status === 'draft' });
  const progress = useCourseProgress(course);
  const book = course.bookId ? books.find((b) => b.id === course.bookId) : undefined;
  const firstLesson = course.lessons[0]!;
  const target = course.lessons.find((l) => l.id === progress.continueId) ?? firstLesson;
  const targetNumber = course.lessons.indexOf(target) + 1;

  return (
    <Container className="py-10 sm:py-14">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-1">
          <li>
            <Link to="/courses" className="hover:text-ink hover:underline">
              Courses
            </Link>
          </li>
          <li className="flex items-center gap-1">
            <ChevronRight aria-hidden="true" className="size-4" />
            <span aria-current="page" className="font-semibold text-ink">
              {course.title}
            </span>
          </li>
        </ol>
      </nav>

      {course.status === 'draft' && (
        <p className="mb-6 flex items-center gap-2 rounded-2xl border border-amber-600/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-900 dark:text-amber-100">
          <PencilLine aria-hidden="true" className="size-4 shrink-0" />
          Draft — visible only in development and preview builds. It is not on the public site yet.
        </p>
      )}

      <div className="grid gap-10 lg:grid-cols-[1fr_20rem] lg:gap-14">
        <header className="flex flex-col gap-4">
          <p className="text-xs font-semibold tracking-[0.18em] text-accent-cyan uppercase">Free reading course</p>
          <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-ink sm:text-4xl lg:text-5xl">{course.title}</h1>
          {course.subtitle && <p className="text-lg text-muted">{course.subtitle}</p>}
          <p className="max-w-2xl text-ink">{course.description.en}</p>
          {course.description.my && (
            <p lang="my" className="max-w-2xl text-muted">
              {course.description.my}
            </p>
          )}

          <ul className="flex flex-wrap gap-2">
            <li>
              <Badge tone="cyan">Free</Badge>
            </li>
            <li>
              <Badge>
                <ListChecks aria-hidden="true" className="size-3" />
                {course.lessons.length} lessons
              </Badge>
            </li>
            <li>
              <Badge>
                <Clock aria-hidden="true" className="size-3" />
                {courseMinutes(course)} min read
              </Badge>
            </li>
            <li>
              <Badge>
                <BookOpenText aria-hidden="true" className="size-3" />
                {LEVEL_LABEL[course.level]}
              </Badge>
            </li>
            <li>
              <Badge>
                <Languages aria-hidden="true" className="size-3" />
                Burmese · English terms
              </Badge>
            </li>
          </ul>

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <Link to={lessonPath(course, target)} className={buttonClasses('primary', 'lg')}>
              {progress.finished ? 'Read again' : progress.started ? `Continue — lesson ${targetNumber}` : 'Start the course'}
              <ArrowRight aria-hidden="true" className="size-5" />
            </Link>
            {progress.started && (
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`Reset your progress for “${course.title}”?`)) progress.reset();
                }}
                className={buttonClasses('ghost', 'md')}
              >
                <RotateCcw aria-hidden="true" className="size-4" />
                Reset progress
              </button>
            )}
          </div>
        </header>

        <aside className="flex flex-col gap-4 lg:pt-8">
          <section aria-labelledby="progress-title" className="rounded-3xl border border-line bg-surface p-5 shadow-sm">
            <h2 id="progress-title" className="mb-3 font-bold text-ink">
              Your progress
            </h2>
            <ProgressMeter value={progress.completedCount} max={course.lessons.length} label={`${course.title} progress`} />
            <p className="mt-2 text-sm text-muted">
              {progress.completedCount} of {course.lessons.length} lessons complete
            </p>
            <p className="mt-3 text-xs text-muted">Saved in this browser only — no account needed.</p>
          </section>
          {book && (
            <Link
              to={`/books/${book.slug}`}
              className="flex items-center gap-4 rounded-3xl border border-line bg-surface p-4 shadow-sm hover:border-accent-blue/40 hover:bg-surface-2"
            >
              <div className="w-16 shrink-0">
                <BookCover book={book} className="shadow-md" />
              </div>
              <span className="flex flex-col gap-0.5">
                <span className="text-xs font-semibold text-accent-cyan">Based on the handbook</span>
                <span className="font-semibold text-ink">{book.title}</span>
                <span className="text-xs text-muted">Read or download the PDF →</span>
              </span>
            </Link>
          )}
        </aside>
      </div>

      {course.outcomes.length > 0 && (
        <section aria-labelledby="outcomes-title" className="mt-12">
          <h2 id="outcomes-title" className="mb-4 text-2xl font-bold tracking-tight text-ink">
            What you will learn
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {course.outcomes.map((outcome) => (
              <li key={outcome.en} className="flex gap-3 rounded-2xl border border-line bg-surface p-4 text-ink">
                <CheckCircle2 aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span className="flex flex-col gap-0.5">
                  <span>{outcome.en}</span>
                  {outcome.my && (
                    <span lang="my" className="text-sm text-muted">
                      {outcome.my}
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="lessons-title" className="mt-12">
        <h2 id="lessons-title" className="mb-4 text-2xl font-bold tracking-tight text-ink">
          Lessons
        </h2>
        <LessonList course={course} done={progress.done} />
      </section>
    </Container>
  );
}
