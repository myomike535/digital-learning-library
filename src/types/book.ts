export type AccessType = 'free' | 'premium';
export type BookStatus = 'published' | 'coming-soon';
export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

/** Text available in English and Burmese. `null` = not written yet. */
export interface LocalizedText {
  en: string | null;
  my: string | null;
}

export interface Book {
  /** Stable identifier — never change it once published (favorites refer to it). */
  id: string;
  /** URL segment: /books/<slug>. kebab-case, unique. */
  slug: string;
  title: string;
  subtitle: string | null;
  description: LocalizedText;
  /** Must match an id in categories.json. */
  category: string;
  tags: string[];
  difficulty: Difficulty | null;
  author: string | null;
  volume: number | null;
  edition: string | null;
  pageCount: number | null;
  lessonCount: number | null;
  /** Path under /public, e.g. "/covers/<slug>.webp". `null` → generated cover. */
  coverImage: string | null;
  previewUrl: string | null;
  /** Free books only. Premium books must keep this `null`. */
  downloadUrl: string | null;
  practicalZipUrl: string | null;
  videoUrl: string | null;
  accessType: AccessType;
  status: BookStatus;
  /** ISO date (YYYY-MM-DD) or `null` when unknown / not yet released. */
  publishedAt: string | null;
  featured: boolean;
  learningObjectives: string[];
}

/** An ordered reading list of books (src/data/learning-paths.json). */
export interface LearningPath {
  id: string;
  title: LocalizedText & { en: string };
  description: LocalizedText;
  /** Book ids in reading order. */
  bookIds: string[];
  /** Shown on the home page. */
  featured: boolean;
}

export type CoursePlatform = 'tiktok' | 'youtube' | 'facebook';

/** A short video course (src/data/courses.json). */
export interface Course {
  id: string;
  title: string;
  description: LocalizedText;
  platform: CoursePlatform;
  /** `null` until the course is published. */
  url: string | null;
  /** Real count only — `null` when unknown. */
  episodeCount: number | null;
  relatedBookIds: string[];
  status: BookStatus;
}

export interface Category {
  id: string;
  label: LocalizedText & { en: string };
  /** Key into the icon map in components/book/CategoryIcon.tsx. */
  icon: string;
}
