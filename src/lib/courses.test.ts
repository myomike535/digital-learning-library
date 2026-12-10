import { beforeEach, describe, expect, it } from 'vitest';
import { validateReadingCourse } from './validate';
import { courseMinutes, getCoursesForBook, getLessonMeta, getReadingCourse, lessonNumber, loadLesson, readingCourses } from './courses';
import {
  getProgressState,
  markLessonVisited,
  resetCourseProgress,
  resetProgressCache,
  saveQuizScore,
  setLessonDone,
} from './courseProgress';
import { STORAGE_KEYS } from './storage';

const refs = { bookIds: new Set(['sql-complete-handbook']), categoryIds: new Set(['database']) };
const valid = () => ({
  id: 'sql-basics',
  title: 'SQL Basics',
  subtitle: null,
  description: { en: 'Learn SQL', my: null },
  level: 'beginner',
  category: 'database',
  bookId: 'sql-complete-handbook',
  status: 'draft',
  outcomes: [{ en: 'one', my: null }],
  lessons: [
    { id: '01-intro', title: 'Intro', summary: 'Start here', summaryMy: 'ဒီကစပါ' },
    { id: '02-select', title: 'Select', summary: 'Read data', summaryMy: null },
  ],
});

describe('validateReadingCourse', () => {
  it('accepts a valid course', () => {
    const { course, errors } = validateReadingCourse(valid(), 'sql-basics', refs);
    expect(errors).toEqual([]);
    expect(course?.lessons).toHaveLength(2);
  });

  it.each([
    ['id must match the folder', { id: 'other' }, /must equal the folder name/],
    ['unknown book', { bookId: 'nope' }, /not a book id/],
    ['unknown category', { category: 'cooking' }, /not a category id/],
    ['bad status', { status: 'live' }, /"draft" or "published"/],
    ['bad level', { level: 'expert' }, /beginner \| intermediate \| advanced/],
    ['empty lessons', { lessons: [] }, /non-empty array/],
    ['English description required', { description: { en: null, my: 'x' } }, /description\.en/],
    ['lesson out of order', { lessons: [{ id: '02-select', title: 'S', summary: 's', summaryMy: null }] }, /lesson 1 must start with "01-"/],
    ['bad lesson id', { lessons: [{ id: 'intro', title: 'I', summary: 's', summaryMy: null }] }, /must look like "03-select-where"/],
    ['lesson without summary', { lessons: [{ id: '01-intro', title: 'I', summary: '', summaryMy: null }] }, /summary/],
    ['empty Myanmar summary', { lessons: [{ id: '01-intro', title: 'I', summary: 's', summaryMy: ' ' }] }, /summaryMy/],
    ['plain-text outcome', { outcomes: ['one'] }, /outcomes\[0\]: must be/],
    ['outcome without English', { outcomes: [{ en: '', my: 'x' }] }, /outcomes\[0\]\.en/],
    ['unknown field', { price: 5 }, /unknown field/],
  ])('rejects %s', (_label, patch, message) => {
    const { course, errors } = validateReadingCourse({ ...valid(), ...patch }, 'sql-basics', refs);
    expect(course).toBeNull();
    expect(errors.map((e) => `${e.path}: ${e.message}`).join('\n')).toMatch(message);
  });

  it('reports a missing field', () => {
    const raw: Record<string, unknown> = valid();
    delete raw.outcomes;
    expect(validateReadingCourse(raw, 'sql-basics', refs).errors[0]!.message).toMatch(/missing field/);
  });
});

describe('course data layer', () => {
  it('loads the SQL Fundamentals draft (drafts are visible in tests)', () => {
    const course = getReadingCourse('sql-fundamentals');
    expect(course?.status).toBe('draft');
    expect(readingCourses.map((c) => c.id)).toContain('sql-fundamentals');
    expect(getCoursesForBook('sql-complete-handbook').map((c) => c.id)).toEqual(['sql-fundamentals']);
    expect(getReadingCourse('nope')).toBeUndefined();
  });

  it('has build-time reading minutes and quiz counts for every lesson', () => {
    const course = getReadingCourse('sql-fundamentals')!;
    for (const lesson of course.lessons) {
      const meta = getLessonMeta(course.id, lesson.id);
      expect(meta.minutes, lesson.id).toBeGreaterThanOrEqual(1);
      expect(meta.quizCount, lesson.id).toBeGreaterThan(0);
    }
    expect(courseMinutes(course)).toBe(course.lessons.reduce((s, l) => s + getLessonMeta(course.id, l.id).minutes, 0));
  });

  it('lazy-loads compiled lesson HTML once', async () => {
    const first = loadLesson('sql-fundamentals', '02-build-your-database');
    expect(first).toBe(loadLesson('sql-fundamentals', '02-build-your-database'));
    const lesson = await first!;
    expect(lesson.html).toContain('CREATE TABLE');
    expect(lesson.quiz.length).toBeGreaterThan(0);
    expect(loadLesson('sql-fundamentals', '99-missing')).toBeNull();
  });

  it('numbers lessons from their position', () => {
    expect(lessonNumber(0)).toBe('01');
    expect(lessonNumber(9)).toBe('10');
  });
});

describe('course progress store', () => {
  beforeEach(() => {
    localStorage.clear();
    resetProgressCache();
  });

  it('records visits, completion and best quiz scores', () => {
    markLessonVisited('c', '01-a');
    setLessonDone('c', '01-a', true);
    setLessonDone('c', '01-a', true); // idempotent
    saveQuizScore('c', '01-a', 50);
    saveQuizScore('c', '01-a', 25); // lower score does not replace the best
    saveQuizScore('c', '01-a', 100);
    expect(getProgressState().c).toEqual({ done: ['01-a'], last: '01-a', quiz: { '01-a': 100 } });

    resetProgressCache();
    expect(getProgressState().c?.done).toEqual(['01-a']); // persisted

    setLessonDone('c', '01-a', false);
    expect(getProgressState().c?.done).toEqual([]);
  });

  it('resets one course only', () => {
    setLessonDone('a', '01-x', true);
    setLessonDone('b', '01-y', true);
    resetCourseProgress('a');
    expect(Object.keys(getProgressState())).toEqual(['b']);
  });

  it('drops corrupt entries but keeps valid ones', () => {
    localStorage.setItem(
      STORAGE_KEYS.courseProgress,
      JSON.stringify({ good: { done: ['01-a'], last: null, quiz: {} }, bad: { done: 'nope' }, worse: { done: [], last: null, quiz: { x: 500 } } }),
    );
    expect(Object.keys(getProgressState())).toEqual(['good']);
    localStorage.setItem(STORAGE_KEYS.courseProgress, '{not json');
    resetProgressCache();
    expect(getProgressState()).toEqual({});
  });
});

describe('sql-joins course', () => {
  it('is linked to the SQL JOINs handbook, labels its example data and compiles every lesson', async () => {
    const course = getReadingCourse('sql-joins')!;
    expect(course.lessons).toHaveLength(15);
    expect(getCoursesForBook('sql-joins-concept-mastery-v1').map((c) => c.id)).toEqual(['sql-joins']);
    const first = await loadLesson(course.id, course.lessons[0]!.id)!;
    expect(first.html).toContain('example values chosen for this course');
    for (const lesson of course.lessons) {
      const compiled = await loadLesson(course.id, lesson.id)!;
      expect(compiled.quiz.length, lesson.id).toBe(3);
    }
  });
});

describe('python-oop course', () => {
  it('is linked to the Python OOP handbook and compiles every lesson', async () => {
    const course = getReadingCourse('python-oop')!;
    expect(course.lessons).toHaveLength(12);
    expect(getCoursesForBook('python-oop-concept-handbook').map((c) => c.id)).toEqual(['python-oop']);
    for (const lesson of course.lessons) {
      const compiled = await loadLesson(course.id, lesson.id)!;
      expect(compiled.html, lesson.id).toContain('<figure class="code-block"');
      expect(compiled.quiz.length, lesson.id).toBeGreaterThanOrEqual(3);
    }
  });
});
