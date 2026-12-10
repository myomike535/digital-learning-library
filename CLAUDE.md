# CLAUDE.md — Myo’ Learning Lab (Digital Learning Library)

Brand: **Myo’ Learning Lab** · Tagline: **One Library. Unlimited Learning.**
Stack: React 19 + TypeScript 6.0 (strict) · Vite 8 · Tailwind CSS v4 · lucide-react v1 · react-router v8 (declarative `BrowserRouter`) · Vitest 5.
- TypeScript is pinned `~6.0` because typescript-eslint 8 does not support TS 7 yet — don't bump it alone.
- lucide-react v1 has no brand icons — TikTok/Facebook glyphs live in `src/components/brand/SocialIcons.tsx`.
Full plan and roadmap: [PLAN.md](PLAN.md). Read it before starting any step.

## Workflow rules
- Work in roadmap steps (PLAN.md §9). Do not start the next step until the current one is approved.
- **Never overwrite or delete an existing file without asking.** Creating new files inside this project is fine.
- Do not deploy, create cloud resources, push to a remote, or publish anything without explicit approval.
- Do not add a runtime dependency without asking. Dev-only tooling already listed in PLAN.md §2 is pre-approved.
- **Never claim a check passed unless it was actually run** in this session; paste the real output into reports.
- The user reads replies in Burmese (Myanmar); code, comments, commit messages and docs stay in English.

## Commands
```bash
npm run dev        # Vite dev server
npm run build      # validate catalog → tsc -b → vite build → prerender pages, robots.txt, sitemap.xml (must be clean)
npm run lint       # ESLint
npm run test       # Vitest (run mode)
npm run validate   # validate src/data/*.json only
npm run preview    # serve dist/
```
npm reaches the registry through the local proxy `http://127.0.0.1:8118` (env `HTTP(S)_PROXY`); this works as-is. Do not "fix" it.

## Architecture (layers flow one way)
`src/data/*.json` → `src/lib/` (pure logic) → `src/hooks/` → `src/components/` → `src/pages/`
- Components **never import JSON directly**; use `lib/catalog.ts`.
- `lib/` is framework-free and unit-tested (query, validate, links, storage).
- All brand text, mission, social links, contact and production URL live **only** in `src/config/site.ts`.
- Content data: `books.json`, `categories.json`, `learning-paths.json`, `courses.json` — all validated by `lib/validate.ts` + `npm run validate`.
- Adding a book = editing `src/data/books.json` only (plus optionally dropping `public/covers/<slug>.webp`). User guide: [docs/ADDING_BOOKS.md](docs/ADDING_BOOKS.md).
- `lib/validate.ts`, `lib/links.ts`, `lib/categoryIcons.ts`, `lib/seo.ts` and `config/site.ts` are also run by Node (`scripts/validate-catalog.ts`, `scripts/prerender.ts`, type stripping): keep them dependency-free, use explicit `.ts` relative imports, `import type` for types, no enums/namespaces.
- When the `Book` interface changes, update `BOOK_KEYS` + rules in `lib/validate.ts`, the templates in `docs/ADDING_BOOKS.md`, and every entry in `books.json`.

## Data integrity — hard rules
- **Never invent** URLs, cover images, page/lesson counts, dates, prices, authors, download counts, ratings, reviews, user statistics, or social links. Unknown = `null` (or `[]`), and the UI hides or shows "—".
- `accessType: "premium"` ⇒ `downloadUrl` and `practicalZipUrl` must be `null`. Premium shows an Inquiry action. State plainly in UI/docs that client-side labels are not access control.
- `status: "coming-soon"` ⇒ no download URL; show a "Coming Soon" label, never an active download button.
- Never render a working download/open button for a missing or invalid URL.
- The validator (`lib/validate.ts`) must stay strict; extend it when the `Book` interface changes.

## Reading courses (step 09)
- Content: `src/content/courses/<id>/course.json` + `NN-lesson.md`; author guide [docs/ADDING_COURSES.md](docs/ADDING_COURSES.md); plan [docs/COURSES_PLAN.md](docs/COURSES_PLAN.md).
- Lessons are compiled at **build time** by `scripts/lesson-compiler.ts` (marked + shiki, devDependencies) via `scripts/vite-plugin-lessons.ts`; never ship a Markdown parser/highlighter to the browser.
- Lesson text is drafted **only from Myo's own handbook PDFs**; no new facts. Every SQL example is run (local SQL Server, tempdb, ROLLBACK) before review.
- Lessons are **bilingual (English + Myanmar)** — user request 10-Dec: English paragraph, then the Myanmar one; quiz text `"English\nMyanmar"`; course.json has `summaryMy` and `outcomes: [{ en, my }]`. Code shows without font ligatures (`>=` must not become ≥).
- `status: "draft"` is visible only in dev/tests/Vercel preview (`src/lib/drafts.ts`); in production builds the plugin replaces draft course.json and lessons with `null` — no draft text in `dist/`.
- Progress lives in `localStorage` `mll:progress:v1` (`lib/courseProgress.ts`). `Course` in book.ts = *video* course; `ReadingCourse` = reading course.
- Tests that render a lesson must `await loadLesson(…)` first (React 19 `use()` + Testing Library act quirk); scope role queries to a section — shiki output makes page-wide role queries slow.
## Free tools (/tools)
- Apps are copied from `D:\Software\Utilities.Tool` by `npm run sync:tools` (scripts/sync-tools.ts) into **generated** `public/apps/` — never edit there; guide [docs/TOOLS.md](docs/TOOLS.md).
- `src/data/tools.json` = the published list (validated). Never publish PasswordManager, lowCodeValidator, MiniERP, ExpenseTracker, ToDo, BackupRestore or API-key AI apps.
- `/apps/*` has its own relaxed CSP in vercel.json (inline + eval for Vue); the rest of the site keeps the strict CSP — keep the `/((?!apps/).*)` split.

## Code conventions
- TypeScript strict, no `any`; types in `src/types/`. Named exports; one component per file, `PascalCase.tsx`; hooks `useXxx.ts`.
- Tailwind v4 is CSS-first: tokens in `src/index.css` under `@theme`; **no `tailwind.config.js`**. Dark mode via `@custom-variant dark` on the `dark` class.
- Use design tokens (`bg-surface`, `text-accent-blue`, …), not raw hex in components.
- External links only through `<ExternalLink>` (`target="_blank" rel="noopener noreferrer"`, https + allow-listed host).
- Google Drive URLs only through `lib/links.ts` helpers (`toDrivePreview`, `toDriveDownload`, `toDriveOpen`).
- localStorage only through `lib/storage.ts`; keys `mll:<name>:v<N>`; always tolerate missing/corrupt values.
- Images: `loading="lazy"`, `decoding="async"`, explicit `width`/`height`; broken/missing cover → `BookCover` fallback.

## UI / accessibility
- Palette: navy base, electric blue, neon purple, cyan accents; glass effect only on navbar and hero.
- Text contrast ≥ 4.5:1 in **both** themes. Visible focus ring on every interactive element.
- Keyboard: all controls reachable and operable; `/` focuses search, `Esc` clears it; no nested interactive elements inside cards.
- Motion: subtle (150–250 ms), always under `motion-safe:` / `prefers-reduced-motion`. **CSS + View Transitions only — no animation library.**
  - Scroll reveal = `.reveal` class (CSS `animation-timeline: view()`, `--stagger` 0–3); unsupported browsers just show content.
  - Page transitions = keyed `<ViewTransition>` in `PageShell` — keep `<Suspense>` **outside** it (a remounted boundary flashes "Loading…"), and `default="none"` so in-page updates never animate.
  - Card → detail cover glide: `coverTransitionName(slug)` from `lib/motion.ts`; only the clicked card is tagged (duplicate names abort the transition).
  - Inputs bound to URL state need a local draft (see `CatalogPage` search) — URL updates are transitions and commit late.
- Burmese text: Noto Sans Myanmar (self-hosted in `public/fonts/`), line-height ≈ 1.9; keep English technical terms in English.
- Mobile first; test at 360 px, 768 px, 1280 px.

## Testing
- Vitest + Testing Library; tests colocated as `*.test.ts(x)`.
- Must have tests: search, each filter, combined filters, sort (incl. `null` dates), validator rules, Drive URL helpers, favorites storage.
- Before reporting a step done: `npm run validate && npm run lint && npm run test && npm run build`, and report the actual results.
