import type { Difficulty, LocalizedText } from './book.ts';

/**
 * Free online reading courses (src/content/courses/<id>/course.json + one Markdown file per lesson).
 * Not to be confused with `Course` in book.ts, which is a short *video* course (TikTok etc.).
 */
export type ReadingCourseStatus = 'draft' | 'published';

export interface CourseLessonRef {
  /** Kebab-case, starts with the 2-digit lesson number, e.g. "03-select-where". File = `<id>.md`. */
  id: string;
  title: string;
  /** One line in English — lesson lists and the page description. */
  summary: string;
  /** The same line in Myanmar, or null. */
  summaryMy: string | null;
}

/** Bilingual line: English is required, Myanmar optional. */
export interface BilingualLine {
  en: string;
  my: string | null;
}

export interface ReadingCourse {
  /** Folder name and URL segment: /courses/<id>. */
  id: string;
  title: string;
  subtitle: string | null;
  description: LocalizedText;
  level: Difficulty;
  /** Category id from categories.json. */
  category: string;
  /** The handbook this course is based on (books.json id), or null. */
  bookId: string | null;
  /** "draft" = visible only in `npm run dev` and Vercel preview deployments. */
  status: ReadingCourseStatus;
  /** What the learner can do after the course (English + Myanmar). */
  outcomes: BilingualLine[];
  lessons: CourseLessonRef[];
}

export interface QuizQuestion {
  q: string;
  options: string[];
  /** 0-based index into `options`. */
  answer: number;
  /** Short explanation shown after checking. */
  why: string | null;
}

export interface LessonHeading {
  id: string;
  text: string;
}

/** Output of the build-time lesson compiler (scripts/lesson-compiler.ts). */
export interface CompiledLesson {
  /** Trusted HTML generated from the repo's Markdown (raw HTML in Markdown is escaped). */
  html: string;
  headings: LessonHeading[];
  quiz: QuizQuestion[];
  minutes: number;
}

/** Small per-lesson facts loaded eagerly (lesson lists, course totals). */
export interface LessonMeta {
  minutes: number;
  quizCount: number;
}
