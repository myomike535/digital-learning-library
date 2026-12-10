/**
 * `npm run validate` — checks src/data/books.json + categories.json.
 * Runs automatically before `npm run build`. Exit code 1 = the catalog must be fixed.
 * Executed directly by Node ≥ 22.18 (built-in TypeScript type stripping, no extra tools).
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  formatIssue,
  validateCatalog,
  validateCourses,
  validateLearningPaths,
  validateTools,
  type ValidationIssue,
} from '../src/lib/validate.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function readJson(relativePath: string): unknown {
  try {
    return JSON.parse(readFileSync(join(root, relativePath), 'utf8'));
  } catch (error) {
    console.error(`✖ ${relativePath}: cannot be read as JSON — ${(error as Error).message}`);
    console.error('  Tip: look for a missing comma, a trailing comma, or an unclosed quote near that position.');
    process.exit(1);
  }
}

const result = validateCatalog(readJson('src/data/books.json'), readJson('src/data/categories.json'));
const bookIds = new Set(result.books.map((b) => b.id));
const paths = validateLearningPaths(readJson('src/data/learning-paths.json'), bookIds);
const courses = validateCourses(readJson('src/data/courses.json'), bookIds);
const errors: ValidationIssue[] = [...result.errors, ...paths.errors, ...courses.errors];

// File-system check the pure validator can't do: cover images must exist in public/.
for (const book of result.books) {
  if (book.coverImage && !existsSync(join(root, 'public', book.coverImage))) {
    errors.push({
      file: 'books.json',
      path: `"${book.id}" › coverImage`,
      message: `file public${book.coverImage} does not exist — upload it or set coverImage to null`,
    });
  }
}

// Free tools: tools.json + the synced copies in public/apps/ (npm run sync:tools).
const toolsResult = validateTools(readJson('src/data/tools.json'));
errors.push(...toolsResult.errors);
for (const tool of toolsResult.items) {
  if (!existsSync(join(root, 'public/apps', tool.file))) {
    errors.push({ file: 'tools.json', path: `"${tool.id}" › file`, message: `public/apps/${tool.file} is missing — run "npm run sync:tools"` });
  }
}

const verbose = process.argv.includes('--verbose');

if (result.warnings.length > 0) {
  if (verbose) {
    console.log(`ℹ ${result.warnings.length} note(s) — optional information still to fill in:`);
    for (const warning of result.warnings) console.log(`  · ${formatIssue(warning)}`);
  } else {
    console.log(`ℹ ${result.warnings.length} book(s) have optional fields not filled in yet (run "npm run validate -- --verbose" to list them).`);
  }
}

if (errors.length > 0) {
  console.error(`✖ Catalog has ${errors.length} error(s):`);
  for (const error of errors) console.error(`  ✖ ${formatIssue(error)}`);
  process.exit(1);
}

const published = result.books.filter((b) => b.status === 'published').length;
console.log(
  `✔ Catalog OK — ${result.books.length} books (${published} published, ${result.books.length - published} coming soon), ` +
    `${result.categories.length} categories, ${paths.items.length} learning paths, ${courses.items.length} courses, ${toolsResult.items.length} tools.`,
);
