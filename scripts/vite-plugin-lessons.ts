/**
 * Vite plugin: turns lesson Markdown into JS modules at build time.
 *
 *   import lesson from '…/03-select-where.md'        → CompiledLesson { html, headings, quiz, minutes }
 *   import meta   from '…/03-select-where.md?meta'   → LessonMeta { minutes, quizCount } (tiny, loaded eagerly)
 *
 * Draft courses in a build that hides drafts (production): course.json and every lesson become
 * `null`, so no draft text ships in the public bundle — not even as an unlinked chunk.
 *
 * Any authoring error (see lesson-compiler.ts) fails the build / shows the Vite error overlay.
 */
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import type { Plugin } from 'vite';
import { compileLesson } from './lesson-compiler.ts';

const LESSON_FILE = /\/src\/content\/courses\/[^/]+\/\d{2}-[^/]+\.md$/;
const COURSE_FILE = /\/src\/content\/courses\/[^/]+\/course\.json$/;

async function isDraftCourse(courseJsonPath: string): Promise<boolean> {
  try {
    const raw: unknown = JSON.parse(await readFile(courseJsonPath, 'utf8'));
    return typeof raw === 'object' && raw !== null && (raw as { status?: unknown }).status !== 'published';
  } catch {
    return false; // let the validator report broken JSON
  }
}

export function lessonsPlugin({ showDrafts }: { showDrafts: boolean }): Plugin {
  return {
    name: 'mll-lessons',
    enforce: 'pre',
    async load(id) {
      const [file = '', query = ''] = id.split('?');
      const path = file.replace(/\\/g, '/');

      if (COURSE_FILE.test(path)) {
        if (showDrafts || !(await isDraftCourse(file))) return null; // normal JSON import
        this.addWatchFile(file);
        return { code: 'null', map: null }; // still JSON — Vite's JSON plugin turns it into `export default null`
      }

      if (!LESSON_FILE.test(path)) return null;
      this.addWatchFile(file);
      if (!showDrafts && (await isDraftCourse(join(dirname(file), 'course.json')))) {
        return { code: 'export default null;', map: null };
      }
      const { lesson, errors } = await compileLesson(await readFile(file, 'utf8'));
      if (errors.length) this.error(`Lesson ${path}:\n  - ${errors.join('\n  - ')}`);
      const data = query === 'meta' ? { minutes: lesson.minutes, quizCount: lesson.quiz.length } : lesson;
      return { code: `export default ${JSON.stringify(data)};`, map: null };
    },
  };
}
