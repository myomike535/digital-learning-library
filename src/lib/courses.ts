/**
 * Free online reading courses — runtime data layer.
 *
 * Course metadata (course.json) and per-lesson facts (minutes, quiz count) are bundled eagerly;
 * the lesson body (HTML) is a separate lazy chunk per lesson. Everything is validated the same way
 * as `npm run validate`; invalid courses are dropped (and logged) instead of rendered.
 */
import type { CompiledLesson, CourseLessonRef, LessonMeta, ReadingCourse } from '../types/course';
import { bookIds, categoryIds } from './catalog';
import { formatIssue, validateReadingCourse } from './validate';

const courseFiles = import.meta.glob<unknown>('/src/content/courses/*/course.json', { eager: true, import: 'default' });
const lessonMetaFiles = import.meta.glob<LessonMeta>('/src/content/courses/*/*.md', {
  eager: true,
  import: 'default',
  query: '?meta',
});
const lessonLoaders = import.meta.glob<CompiledLesson>('/src/content/courses/*/*.md', { import: 'default' });

const lessonKey = (courseId: string, lessonId: string) => `/src/content/courses/${courseId}/${lessonId}.md`;

function loadCourses(showDrafts: boolean): ReadingCourse[] {
  const list: ReadingCourse[] = [];
  for (const [path, raw] of Object.entries(courseFiles)) {
    const folder = /\/courses\/([^/]+)\/course\.json$/.exec(path)?.[1] ?? '';
    const { course, errors } = validateReadingCourse(raw, folder, { bookIds, categoryIds });
    const missing = course?.lessons.filter((l) => !(`${lessonKey(course.id, l.id)}?meta` in lessonMetaFiles || lessonKey(course.id, l.id) in lessonMetaFiles));
    if (!course || errors.length) {
      if (import.meta.env.DEV) for (const e of errors) console.error(formatIssue(e));
      continue;
    }
    if (missing?.length) {
      if (import.meta.env.DEV) console.error(`Course "${course.id}": missing lesson files ${missing.map((l) => l.id).join(', ')}`);
      continue;
    }
    if (course.status === 'draft' && !showDrafts) continue;
    list.push(course);
  }
  return list.sort((a, b) => a.title.localeCompare(b.title));
}

/** Courses visible in this build (drafts only in dev / tests / Vercel preview). */
export const readingCourses: readonly ReadingCourse[] = Object.freeze(loadCourses(__SHOW_DRAFT_COURSES__));

export function getReadingCourse(id: string | undefined): ReadingCourse | undefined {
  return readingCourses.find((c) => c.id === id);
}

export function getLessonMeta(courseId: string, lessonId: string): LessonMeta {
  const key = lessonKey(courseId, lessonId);
  return lessonMetaFiles[`${key}?meta`] ?? lessonMetaFiles[key] ?? { minutes: 1, quizCount: 0 };
}

export function courseMinutes(course: ReadingCourse): number {
  return course.lessons.reduce((sum, l) => sum + getLessonMeta(course.id, l.id).minutes, 0);
}

export function getLessonIndex(course: ReadingCourse, lessonId: string | undefined): number {
  return course.lessons.findIndex((l) => l.id === lessonId);
}

export function lessonPath(course: Pick<ReadingCourse, 'id'>, lesson: Pick<CourseLessonRef, 'id'>): string {
  return `/courses/${course.id}/${lesson.id}`;
}

/** "Lesson 03" — from the position, so the number always matches the list. */
export function lessonNumber(index: number): string {
  return String(index + 1).padStart(2, '0');
}

export function getCoursesForBook(bookId: string): ReadingCourse[] {
  return readingCourses.filter((c) => c.bookId === bookId);
}

/** A promise that also records its result, so React's `use()` can read a loaded lesson without suspending. */
type TrackedPromise<T> = Promise<T> & { status?: 'pending' | 'fulfilled' | 'rejected'; value?: T; reason?: unknown };

const lessonCache = new Map<string, TrackedPromise<CompiledLesson>>();

/** Cached promise for React `use()`; `null` when the lesson file does not exist. */
export function loadLesson(courseId: string, lessonId: string): Promise<CompiledLesson> | null {
  const key = lessonKey(courseId, lessonId);
  const loader = lessonLoaders[key];
  if (!loader) return null;
  let promise = lessonCache.get(key);
  if (!promise) {
    const tracked: TrackedPromise<CompiledLesson> = loader();
    tracked.status = 'pending';
    tracked.then(
      (value) => Object.assign(tracked, { status: 'fulfilled', value }),
      (reason: unknown) => {
        Object.assign(tracked, { status: 'rejected', reason });
        lessonCache.delete(key); // allow a retry (e.g. after a new deploy)
      },
    );
    lessonCache.set(key, tracked);
    promise = tracked;
  }
  return promise;
}
