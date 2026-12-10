/**
 * Build-time compiler for course lessons (src/content/courses/<course>/<NN-lesson>.md).
 *
 * Used by the Vite plugin (scripts/vite-plugin-lessons.ts) and by `npm run validate`.
 * Runs only at build time — `marked` and `shiki` never reach the browser.
 * Executed directly by Node (type stripping): explicit `.ts` imports, no enums.
 *
 * Lesson Markdown rules (also in docs/ADDING_COURSES.md):
 *  - No "# " heading — the lesson title comes from course.json. Sections start with "## ".
 *  - Code fences need a language: ```sql, ```python, ```json … (```text for plain output).
 *  - Callouts: a blockquote whose first line is [!TRY] / [!MISTAKE] / [!REMEMBER] / [!WARNING] / [!TIP] / [!NOTE],
 *    optionally followed by a custom title: "> [!TRY] Your turn".
 *  - Quiz: at most one ```quiz block holding a JSON array of { "q", "options", "answer", "why" }.
 *  - Raw HTML and images are not allowed; links must be internal ("/books/…") or https on an allowed host.
 */
import { Marked, type Tokens } from 'marked';
import { createHighlighter, type BundledLanguage, type Highlighter } from 'shiki';
import { isSafeExternalUrl } from '../src/lib/links.ts';
import { countBurmeseSyllables, countLatinWords, readingMinutes } from '../src/lib/readingTime.ts';
import { escapeHtml } from '../src/lib/seo.ts';
import type { CompiledLesson, LessonHeading, QuizQuestion } from '../src/types/course.ts';

const THEME = 'github-dark-default';

/** Fence language → shiki language. */
const LANGUAGES: Record<string, BundledLanguage> = {
  sql: 'sql',
  tsql: 'sql',
  python: 'python',
  py: 'python',
  json: 'json',
  javascript: 'javascript',
  js: 'javascript',
  typescript: 'typescript',
  ts: 'typescript',
  tsx: 'tsx',
  bash: 'shellscript',
  sh: 'shellscript',
  shell: 'shellscript',
  powershell: 'powershell',
  ps1: 'powershell',
  yaml: 'yaml',
  yml: 'yaml',
  csharp: 'csharp',
  cs: 'csharp',
  html: 'html',
  css: 'css',
  dockerfile: 'dockerfile',
  docker: 'dockerfile',
};

const LABELS: Record<string, string> = {
  sql: 'SQL',
  tsql: 'T-SQL',
  python: 'Python',
  py: 'Python',
  json: 'JSON',
  javascript: 'JavaScript',
  js: 'JavaScript',
  typescript: 'TypeScript',
  ts: 'TypeScript',
  tsx: 'TSX',
  bash: 'Bash',
  sh: 'Shell',
  shell: 'Shell',
  powershell: 'PowerShell',
  ps1: 'PowerShell',
  yaml: 'YAML',
  yml: 'YAML',
  csharp: 'C#',
  cs: 'C#',
  html: 'HTML',
  css: 'CSS',
  dockerfile: 'Dockerfile',
  docker: 'Dockerfile',
  text: 'Output',
};

export const CALLOUTS: Record<string, string> = {
  TRY: 'Try it',
  MISTAKE: 'Common mistake',
  REMEMBER: 'Remember',
  WARNING: 'Warning',
  TIP: 'Tip',
  NOTE: 'Note',
};

const QUIZ_KEYS = ['q', 'options', 'answer', 'why'];
const QUIZ_BLOCK = /^```quiz[ \t]*\n([\s\S]*?)\n```[ \t]*$/gm;

let highlighter: Promise<Highlighter> | null = null;
/** One shared highlighter; grammars are loaded on demand (only the languages a lesson uses). */
async function getHighlighter(markdown: string): Promise<Highlighter> {
  highlighter ??= createHighlighter({ themes: [THEME], langs: [] });
  const hl = await highlighter;
  const needed = new Set<BundledLanguage>();
  for (const match of markdown.matchAll(/^[ \t>]*```[ \t]*([A-Za-z0-9_-]+)/gm)) {
    const language = LANGUAGES[match[1]!.toLowerCase()];
    if (language) needed.add(language);
  }
  const missing = [...needed].filter((l) => !hl.getLoadedLanguages().includes(l));
  if (missing.length) await hl.loadLanguage(...missing);
  return hl;
}

function decodeEntities(html: string): string {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .trim();
}

const isText = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;

/** Pulls the ```quiz block out of the Markdown and checks it. */
export function extractQuiz(markdown: string, errors: string[]): { body: string; quiz: QuizQuestion[] } {
  const blocks = [...markdown.matchAll(QUIZ_BLOCK)];
  if (blocks.length === 0) return { body: markdown, quiz: [] };
  if (blocks.length > 1) errors.push('only one ```quiz block is allowed per lesson');
  const body = markdown.replace(QUIZ_BLOCK, '');
  let parsed: unknown;
  try {
    parsed = JSON.parse(blocks[0]![1]!);
  } catch (error) {
    errors.push(`quiz: not valid JSON — ${(error as Error).message}`);
    return { body, quiz: [] };
  }
  if (!Array.isArray(parsed) || parsed.length === 0) {
    errors.push('quiz: must be a non-empty JSON array of questions');
    return { body, quiz: [] };
  }
  const quiz: QuizQuestion[] = [];
  parsed.forEach((item: unknown, i) => {
    const at = `quiz[${i}]`;
    if (typeof item !== 'object' || item === null || Array.isArray(item)) {
      errors.push(`${at}: must be an object { "q", "options", "answer", "why" }`);
      return;
    }
    const entry = item as Record<string, unknown>;
    const before = errors.length;
    for (const key of Object.keys(entry)) if (!QUIZ_KEYS.includes(key)) errors.push(`${at}: unknown field "${key}"`);
    if (!isText(entry.q)) errors.push(`${at}.q: question text is required`);
    const options = entry.options;
    if (!Array.isArray(options) || options.length < 2 || options.length > 6 || !options.every(isText)) {
      errors.push(`${at}.options: needs 2–6 answer texts`);
    } else if (new Set(options).size !== options.length) {
      errors.push(`${at}.options: contains duplicates`);
    }
    const count = Array.isArray(options) ? options.length : 0;
    if (typeof entry.answer !== 'number' || !Number.isInteger(entry.answer) || entry.answer < 0 || entry.answer >= count) {
      errors.push(`${at}.answer: must be the 0-based index of the correct option (0–${Math.max(0, count - 1)})`);
    }
    if (entry.why !== undefined && entry.why !== null && !isText(entry.why)) errors.push(`${at}.why: must be text or null`);
    if (errors.length === before) {
      quiz.push({ q: entry.q as string, options: options as string[], answer: entry.answer as number, why: (entry.why as string | undefined) ?? null });
    }
  });
  return { body, quiz };
}

/**
 * Lessons are bilingual. Blocks written mainly in Myanmar get lang="my" (font + taller line height);
 * the lesson itself is lang="en". Mixed lines count as Myanmar when Myanmar syllables ≥ English words.
 */
export function markMyanmar(html: string): string {
  return html.replace(/<(p|li|td|th)>([\s\S]*?)<\/\1>/g, (whole, tag: string, inner: string) => {
    const text = decodeEntities(inner);
    const my = countBurmeseSyllables(text);
    return my > 0 && my >= countLatinWords(text) ? `<${tag} lang="my">${inner}</${tag}>` : whole;
  });
}

export interface CompileResult {
  lesson: CompiledLesson;
  /** Problems the author must fix. The build fails when this is not empty. */
  errors: string[];
}

export async function compileLesson(source: string): Promise<CompileResult> {
  const errors: string[] = [];
  const markdown = source.replace(/\r\n?/g, '\n');
  const { body, quiz } = extractQuiz(markdown, errors);
  const hl = await getHighlighter(body);
  const headings: LessonHeading[] = [];

  const marked = new Marked({ gfm: true, breaks: false });
  marked.use({
    renderer: {
      heading({ tokens, depth }: Tokens.Heading) {
        const inner = this.parser.parseInline(tokens);
        if (depth === 1) errors.push(`"# ${decodeEntities(inner)}": no "# " headings — the title comes from course.json; use "## "`);
        if (depth > 2) return false;
        const id = `s-${headings.length + 1}`;
        headings.push({ id, text: decodeEntities(inner) });
        return `<h2 id="${id}">${inner}</h2>\n`;
      },
      code({ text, lang }: Tokens.Code) {
        const name = (lang ?? '').trim().split(/\s+/)[0]!.toLowerCase();
        const language = LANGUAGES[name];
        if (!name) errors.push('code block without a language — write ```sql, ```python … or ```text');
        else if (!language && name !== 'text') errors.push(`code language "${name}" is not supported (use: ${Object.keys(LABELS).join(', ')})`);
        const pre = language
          ? hl.codeToHtml(text, { lang: language, theme: THEME })
          : `<pre class="shiki plain" tabindex="0"><code>${escapeHtml(text)}</code></pre>`;
        const label = LABELS[name] ?? 'Code';
        return (
          `<figure class="code-block" lang="en" translate="no">` +
          `<figcaption class="code-head"><span>${label}</span>` +
          `<button type="button" class="copy-code" data-copy-code aria-label="Copy ${label} code">Copy</button></figcaption>` +
          `${pre}</figure>\n`
        );
      },
      blockquote(token: Tokens.Blockquote) {
        const marker = /^\[!([A-Z]+)\][ \t]*([^\n]*)/.exec(token.text);
        if (!marker) return false;
        const kind = marker[1]!;
        if (!CALLOUTS[kind]) {
          errors.push(`callout [!${kind}] is unknown (use ${Object.keys(CALLOUTS).map((k) => `[!${k}]`).join(', ')})`);
          return false;
        }
        const title = marker[2]!.trim() || CALLOUTS[kind]!;
        const inner = this.parser
          .parse(token.tokens)
          .replace(/^<p>\[![A-Z]+\][^\n<]*\n?/, '<p>')
          .replace(/^<p><\/p>\n?/, '');
        return `<aside class="callout callout-${kind.toLowerCase()}"><p class="callout-title">${escapeHtml(title)}</p>${inner}</aside>\n`;
      },
      html({ text }: Tokens.HTML | Tokens.Tag) {
        errors.push(`raw HTML is not allowed in lessons: ${text.trim().slice(0, 60)}`);
        return escapeHtml(text);
      },
      link({ href, tokens }: Tokens.Link) {
        const text = this.parser.parseInline(tokens);
        if (href.startsWith('#')) return `<a href="${escapeHtml(href)}">${text}</a>`;
        if (href.startsWith('/') && !href.startsWith('//')) return `<a href="${escapeHtml(href)}" data-internal>${text}</a>`;
        if (isSafeExternalUrl(href)) {
          return `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${text}<span class="sr-only"> (opens in new tab)</span></a>`;
        }
        errors.push(`link "${href}" is not allowed — use an internal path like /books/sql-handbook or an https link on an allowed host`);
        return text;
      },
      image({ href }: Tokens.Image) {
        errors.push(`images are not supported in lessons yet (${href})`);
        return '';
      },
    },
  });

  const rendered = await marked.parse(body);
  // Wide tables scroll sideways on phones instead of breaking the layout.
  const html = markMyanmar(rendered)
    .replace(/<table>/g, '<div class="table-scroll" role="region" aria-label="Table" tabindex="0"><table>')
    .replace(/<\/table>/g, '</table></div>');

  return { lesson: { html, headings, quiz, minutes: readingMinutes(body) }, errors };
}
