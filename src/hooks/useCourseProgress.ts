import { useMemo, useSyncExternalStore } from 'react';
import type { ReadingCourse } from '../types/course';
import {
  EMPTY_PROGRESS,
  getProgressState,
  getServerProgressState,
  resetCourseProgress,
  saveQuizScore,
  setLessonDone,
  subscribeProgress,
} from '../lib/courseProgress';

/** Progress for one course, limited to lessons that still exist in course.json. */
export function useCourseProgress(course: ReadingCourse) {
  const state = useSyncExternalStore(subscribeProgress, getProgressState, getServerProgressState);
  const stored = state[course.id] ?? EMPTY_PROGRESS;

  return useMemo(() => {
    const ids = course.lessons.map((l) => l.id);
    const done = new Set(stored.done.filter((id) => ids.includes(id)));
    const last = stored.last && ids.includes(stored.last) ? stored.last : null;
    // "Continue": the last lesson opened if it isn't finished, otherwise the first unfinished one.
    const continueId = last && !done.has(last) ? last : (ids.find((id) => !done.has(id)) ?? null);
    return {
      done,
      quiz: stored.quiz,
      started: done.size > 0 || last !== null,
      completedCount: done.size,
      percent: ids.length ? Math.round((done.size / ids.length) * 100) : 0,
      finished: ids.length > 0 && done.size === ids.length,
      continueId,
      setDone: (lessonId: string, value: boolean) => setLessonDone(course.id, lessonId, value),
      saveQuiz: (lessonId: string, percent: number) => saveQuizScore(course.id, lessonId, percent),
      reset: () => resetCourseProgress(course.id),
    };
  }, [course, stored]);
}
