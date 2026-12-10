import { use, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronRight, Clock, ListChecks, PartyPopper, Undo2 } from 'lucide-react';
import type { CompiledLesson, ReadingCourse } from '../types/course';
import { useCourseProgress } from '../hooks/useCourseProgress';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { markLessonVisited } from '../lib/courseProgress';
import { getLessonIndex, getReadingCourse, lessonNumber, lessonPath, loadLesson } from '../lib/courses';
import { cn } from '../lib/cn';
import { LessonContent } from '../components/learn/LessonContent';
import { LessonList } from '../components/learn/LessonList';
import { ProgressMeter } from '../components/learn/ProgressMeter';
import { Quiz } from '../components/learn/Quiz';
import { Container } from '../components/ui/Container';
import { buttonClasses } from '../components/ui/buttonStyles';
import NotFoundPage from './NotFoundPage';

export default function LessonPage() {
  const { courseId, lessonId } = useParams();
  const course = getReadingCourse(courseId);
  const index = course ? getLessonIndex(course, lessonId) : -1;
  const promise = course && index >= 0 ? loadLesson(course.id, course.lessons[index]!.id) : null;
  if (!course || !promise) return <NotFoundPage title="Lesson not found" />;
  return <LessonReader key={`${course.id}/${index}`} course={course} index={index} promise={promise} />;
}

/** True when a key press belongs to a form field, so ←/→ must not change the page. */
function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  // Focused code blocks / tables use ←/→ to scroll sideways.
  if (target.closest('pre, .table-scroll')) return true;
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
}

function LessonReader({ course, index, promise }: { course: ReadingCourse; index: number; promise: Promise<CompiledLesson> }) {
  const lesson = use(promise);
  const ref = course.lessons[index]!;
  const prev = course.lessons[index - 1];
  const next = course.lessons[index + 1];
  const total = course.lessons.length;
  const navigate = useNavigate();
  const progress = useCourseProgress(course);
  const isDone = progress.done.has(ref.id);

  useDocumentMeta(`${ref.title} — ${course.title}`, ref.summary, { noindex: course.status === 'draft' });

  useEffect(() => {
    markLessonVisited(course.id, ref.id);
  }, [course.id, ref.id]);

  // ← / → move between lessons (not while typing or choosing a quiz answer).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || isTypingTarget(e.target)) return;
      if (e.key === 'ArrowLeft' && prev) navigate(lessonPath(course, prev));
      if (e.key === 'ArrowRight' && next) navigate(lessonPath(course, next));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [course, prev, next, navigate]);

  const lessonList = (
    <LessonList course={course} done={progress.done} currentId={ref.id} variant="compact" />
  );

  return (
    <>
      {/* Page reading progress (CSS scroll-driven; hidden where unsupported). */}
      <div aria-hidden="true" className="reading-progress" />

      <Container className="py-8 sm:py-12">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted">
          <ol className="flex flex-wrap items-center gap-1">
            <li>
              <Link to="/courses" className="hover:text-ink hover:underline">
                Courses
              </Link>
            </li>
            <li className="flex items-center gap-1">
              <ChevronRight aria-hidden="true" className="size-4" />
              <Link to={`/courses/${course.id}`} className="hover:text-ink hover:underline">
                {course.title}
              </Link>
            </li>
            <li className="flex items-center gap-1">
              <ChevronRight aria-hidden="true" className="size-4" />
              <span aria-current="page" className="font-semibold text-ink">
                Lesson {lessonNumber(index)}
              </span>
            </li>
          </ol>
        </nav>

        <div className="grid gap-10 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-12">
          {/* Desktop: sticky lesson list. */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 flex max-h-[calc(100dvh-7rem)] flex-col gap-4 overflow-y-auto pb-4">
              <div>
                <p className="mb-2 text-xs font-semibold tracking-[0.16em] text-muted uppercase">{course.title}</p>
                <ProgressMeter value={progress.completedCount} max={total} label={`${course.title} progress`} />
                <p className="mt-1.5 text-xs text-muted">
                  {progress.completedCount} / {total} complete
                </p>
              </div>
              <nav aria-label="Lessons">{lessonList}</nav>
              {lesson.headings.length > 1 && (
                <nav aria-label="On this page" className="border-t border-line pt-4">
                  <p className="mb-2 text-xs font-semibold tracking-[0.16em] text-muted uppercase">On this page</p>
                  <ul lang="my" className="flex flex-col gap-1 text-sm">
                    {lesson.headings.map((h) => (
                      <li key={h.id}>
                        <a href={`#${h.id}`} className="block rounded-lg px-3 py-1 text-muted hover:bg-surface-2 hover:text-ink">
                          {h.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}
            </div>
          </aside>

          <article className="flex min-w-0 flex-col gap-10">
            {/* Mobile / tablet: collapsible lesson list. */}
            <details className="group rounded-2xl border border-line bg-surface lg:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-semibold text-ink">
                <span>
                  All lessons · {progress.completedCount}/{total} complete
                </span>
                <ChevronRight aria-hidden="true" className="size-5 text-muted motion-safe:transition-transform group-open:rotate-90" />
              </summary>
              <nav aria-label="Lessons" className="border-t border-line p-2">
                {lessonList}
              </nav>
            </details>

            <header className="flex flex-col gap-3">
              <p className="text-xs font-semibold tracking-[0.18em] text-accent-cyan uppercase">
                Lesson {lessonNumber(index)} / {lessonNumber(total - 1)}
              </p>
              <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-ink sm:text-4xl">{ref.title}</h1>
              <p className="text-lg text-muted">{ref.summary}</p>
              {ref.summaryMy && (
                <p lang="my" className="-mt-2 text-muted">
                  {ref.summaryMy}
                </p>
              )}
              <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
                <li className="flex items-center gap-1.5">
                  <Clock aria-hidden="true" className="size-4" />
                  {lesson.minutes} min read
                </li>
                {lesson.quiz.length > 0 && (
                  <li className="flex items-center gap-1.5">
                    <ListChecks aria-hidden="true" className="size-4" />
                    {lesson.quiz.length}-question quiz
                  </li>
                )}
                {isDone && (
                  <li className="flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 aria-hidden="true" className="size-4" />
                    Completed
                  </li>
                )}
              </ul>
            </header>

            <LessonContent html={lesson.html} />

            {lesson.quiz.length > 0 && (
              <Quiz
                questions={lesson.quiz}
                bestScore={progress.quiz[ref.id]}
                onScore={(percent) => progress.saveQuiz(ref.id, percent)}
              />
            )}

            <section
              aria-label="Lesson status"
              className={cn(
                'flex flex-wrap items-center justify-between gap-4 rounded-3xl border p-5 sm:p-6',
                isDone ? 'border-emerald-600/30 bg-emerald-500/10' : 'border-line bg-surface',
              )}
            >
              {isDone ? (
                <>
                  <p className="flex items-center gap-2 font-semibold text-emerald-800 dark:text-emerald-200">
                    {progress.finished ? <PartyPopper aria-hidden="true" className="size-5" /> : <CheckCircle2 aria-hidden="true" className="size-5" />}
                    {progress.finished ? `You finished ${course.title}!` : 'Lesson complete'}
                  </p>
                  <button type="button" onClick={() => progress.setDone(ref.id, false)} className={buttonClasses('ghost', 'sm')}>
                    <Undo2 aria-hidden="true" className="size-4" />
                    Mark as not complete
                  </button>
                </>
              ) : (
                <>
                  <p className="text-sm text-muted">Finished reading? Mark it so “Continue” knows where you are.</p>
                  <button type="button" onClick={() => progress.setDone(ref.id, true)} className={buttonClasses('primary', 'md')}>
                    <CheckCircle2 aria-hidden="true" className="size-5" />
                    Mark lesson complete
                  </button>
                </>
              )}
            </section>

            <nav aria-label="Previous and next lesson" className="grid gap-3 sm:grid-cols-2">
              {prev ? (
                <Link
                  to={lessonPath(course, prev)}
                  className="group flex flex-col gap-1 rounded-2xl border border-line bg-surface p-4 hover:border-accent-blue/40 hover:bg-surface-2"
                >
                  <span className="flex items-center gap-1 text-xs font-semibold text-muted">
                    <ArrowLeft aria-hidden="true" className="size-4 motion-safe:transition-transform motion-safe:group-hover:-translate-x-0.5" />
                    Previous · Lesson {lessonNumber(index - 1)}
                  </span>
                  <span className="font-semibold text-ink">{prev.title}</span>
                </Link>
              ) : (
                <Link
                  to={`/courses/${course.id}`}
                  className="flex flex-col gap-1 rounded-2xl border border-line bg-surface p-4 hover:border-accent-blue/40 hover:bg-surface-2"
                >
                  <span className="flex items-center gap-1 text-xs font-semibold text-muted">
                    <ArrowLeft aria-hidden="true" className="size-4" />
                    Course overview
                  </span>
                  <span className="font-semibold text-ink">{course.title}</span>
                </Link>
              )}
              {next ? (
                <Link
                  to={lessonPath(course, next)}
                  className="group flex flex-col items-end gap-1 rounded-2xl border border-accent-blue/30 bg-accent-blue/5 p-4 text-right hover:border-accent-blue/60 hover:bg-accent-blue/10"
                >
                  <span className="flex items-center gap-1 text-xs font-semibold text-accent-blue">
                    Next · Lesson {lessonNumber(index + 1)}
                    <ArrowRight aria-hidden="true" className="size-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" />
                  </span>
                  <span className="font-semibold text-ink">{next.title}</span>
                </Link>
              ) : (
                <Link
                  to={`/courses/${course.id}`}
                  className="flex flex-col items-end gap-1 rounded-2xl border border-accent-blue/30 bg-accent-blue/5 p-4 text-right hover:border-accent-blue/60"
                >
                  <span className="flex items-center gap-1 text-xs font-semibold text-accent-blue">
                    Last lesson
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </span>
                  <span className="font-semibold text-ink">Back to the course overview</span>
                </Link>
              )}
            </nav>
            <p className="hidden text-center text-xs text-muted sm:block">
              Tip: use the <kbd className="rounded border border-line px-1">←</kbd> / <kbd className="rounded border border-line px-1">→</kbd> keys to
              move between lessons.
            </p>
          </article>
        </div>
      </Container>
    </>
  );
}
