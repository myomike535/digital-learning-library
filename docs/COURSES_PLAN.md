# Step 09 — Free online reading courses · Plan

Status: **approved 07-Dec-2026** (all 4 items in §8). **Phase A + B done** on branch `courses`: engine + all 10 SQL Fundamentals lessons (draft), bilingual English + Myanmar (user request 10-Dec), every script verified on SQL Server 2019. Next: review on the preview link, then publish.

## Decisions already made (07-Dec-2026)

| Topic | Decision |
|---|---|
| Lesson text | Drafted from Myo's own handbook PDFs, then reviewed and approved by Myo before going live |
| Language | Burmese explanations; technical terms, code and SQL keywords stay in English |
| Pilot course | **SQL Fundamentals** (from *SQL Handbook — 2026 Edition*) |
| Features | Progress tracking · quick quiz per lesson · reading time + prev/next · copy-code buttons |

## 1. What the source PDF gives us

*SQL Handbook — 2026 Edition* is already a 10-lesson course, *SQL Fundamentals (Database Series VOL. 01)*. It has one A4 page per lesson, and each page has a short explanation, a practical script, the expected result and a "Try it" task. All lessons use one sample database (`LabCustomers` 1 → many `LabOrders`).

| # | Lesson | Practical |
|---|---|---|
| 01 | SQL Fundamentals — database, table, SQL, SQL Server, roadmap | setup (SSMS + test DB) |
| 02 | Build Your Database — tables, data types, primary & foreign keys | CREATE + INSERT |
| 03 | SELECT & WHERE | filter data |
| 04 | Sort & Filter Smarter — ORDER BY, TOP, LIKE, NULL | top / pattern / NULL |
| 05 | Summarize with SQL — COUNT, SUM, AVG, GROUP BY, HAVING | customer totals |
| 06 | JOIN Tables — INNER vs LEFT JOIN | match customers to orders |
| 07 | Subqueries & CTEs | above average + CTE |
| 08 | Modify Data Safely — INSERT, UPDATE, DELETE, transactions | safe DML with ROLLBACK |
| 09 | Indexes & Performance | compare logical reads |
| 10 | Mini Project & Review | customer sales report |

**Web lesson = the PDF page expanded.** Each lesson keeps the same order: what you will learn, then the explanation, the practical script, the expected result table, common mistakes, Try it, the quiz, and the next lesson. The extra explanation stays strictly within the PDF's topic and examples. No new facts and no invented numbers are added.

## 2. Routes

`/courses` becomes **"Courses"** with two sections: **Free reading courses** at the top, and the existing *video courses* (TikTok) panel below it.

| Route | Page |
|---|---|
| `/courses` | Course cards: title, level, lesson count, total reading time, your progress |
| `/courses/:course` | Overview: what you will learn, lesson list with ✓ ticks, **Start** / **Continue lesson N**, related handbook (PDF) |
| `/courses/:course/:lesson` | Reader: sticky lesson list (desktop) / drawer (mobile), "N min read", content, copy-code, quiz, **Mark complete**, prev / next |

The SQL Handbook detail page also gets a **"Read the free online course"** button. All routes are prerendered, with title, description and JSON-LD `Course` / `LearningResource` for SEO.

## 3. Content format (easy for Myo to edit)

```
src/content/courses/
  sql-fundamentals/
    course.json            ← title, description EN/MY, level, bookId, lesson order, status
    01-sql-fundamentals.md
    02-build-your-database.md
    …
    10-mini-project.md
```

- **Lessons are Markdown.** They contain normal headings, lists, tables and fenced code (` ```sql `).
- **Callouts** use simple markers: `> [!TRY]`, `> [!MISTAKE]`, `> [!REMEMBER]`, `> [!WARNING]`. They render like the coloured boxes in the PDF.
- **The quiz** is one fenced block at the end of the lesson:
  ````
  ```quiz
  [{ "q": "WHERE နဲ့ HAVING ဘာကွာလဲ?", "options": ["…", "…", "…"], "answer": 1, "why": "…" }]
  ```
  ````
- **Reading time is calculated automatically** and never typed by hand. Burmese is counted by syllables, and code counts less.
- **The validator is extended.** `npm run validate` checks the course files: every lesson file exists, the order is unique, the `bookId` exists, the quiz JSON is valid, the answer index is in range, and code fences have a language. Bad content fails the build, the same as `books.json`.

## 4. Draft → review → publish

- `course.json` has `"status": "draft" | "published"`.
- **Drafts only show in `npm run dev`** and on Vercel *preview* deployments, never on production. Vercel Hobby preview URLs ask for your Vercel login by default, so only you can open them.
- **Review flow:**
  1. I push the drafts to a `courses` branch.
  2. You read them on your phone via the preview link.
  3. You send corrections.
  4. You say "publish": the status changes to `published`, the branch merges to `main`, and the course goes live.

## 5. Technical design

- **Build time, not runtime:** a small Vite plugin turns each `.md` lesson into a JS module `{ html, headings, quiz, minutes }`.
  - It uses `marked` (Markdown, zero dependencies) and `shiki` (syntax colours baked in as HTML).
  - Both are **devDependencies only**. The browser downloads no Markdown parser or highlighter.
  - Each lesson is its own lazy chunk.
- **HTML safety:** lessons come only from files in this repo, never from user input.
  - Raw HTML inside Markdown is disabled. Links pass the existing `lib/links.ts` allow-list: external links open in a new tab, and http links are rejected.
  - No CSP change is needed.
- **Progress:** `localStorage` key `mll:progress:v1` through `lib/storage.ts`.
  - It stores `{ courseId: { done: [lessonIds], last: lessonId, quiz: { lessonId: bestScore } } }`.
  - It is browser-only with no login, and the page says so. Corrupt values are ignored.
- **Quiz:** multiple choice with instant feedback and a "why" explanation. It does not block progress, and the best score is saved.
- **Copy code:** the button uses the Clipboard API, falls back to selecting the text, and announces "Copied" to screen readers.
- **Motion and accessibility:**
  - It reuses the existing reveal and page transitions, and adds a reading progress bar.
  - Keyboard shortcuts `←` / `→` go to the previous / next lesson.
  - Burmese line-height stays at 1.9, with a readable line length of about 70 characters.
- **Tests:**
  - Markdown → HTML transform (callouts, code, links)
  - reading-time function
  - validator rules for courses
  - progress storage
  - quiz scoring
  - reader page (prev/next, mark complete, continue)
  - copy button

## 6. SQL correctness check

Every script and **expected result table** in the 10 lessons gets run before review. They run on the local SQL Server inside `tempdb` and in a transaction that is **rolled back**, so nothing is left behind. If the PDF's expected result differs from the real output, I report it to you; I do not silently "fix" it.

## 7. Work order

| Phase | Output | Your action |
|---|---|---|
| **A. Course engine** | Routes, reader, progress, quiz, copy-code, validator, tests, with one sample lesson (Lesson 01) | Approve the look on the preview |
| **B. SQL lessons 02–10** | Burmese drafts + quizzes, SQL verified | Review and correct, then say "publish" |
| **C. Next courses** | Same pipeline for the other handbooks (Python OOP, JSON & API, SQL JOINs, DevOps, ChatGPT for Designers) | Choose the order |

## 8. Needs your approval

1. Add **`marked`** and **`shiki`** as *devDependencies* (build time only; nothing new is shipped to visitors).
2. Change the `/courses` page to "Free reading courses + Video courses", using the same nav item "Courses".
3. Use a **`courses` branch + Vercel preview link** for reviewing drafts. Production only changes when you say "publish".
4. Run the SQL checks on the **local SQL Server (`tempdb`, rolled back)**.
