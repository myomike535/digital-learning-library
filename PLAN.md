# Myo’ Learning Lab — Digital Learning Library · Implementation Plan

> **One Library. Unlimited Learning.**
> Status: **DRAFT — awaiting approval.** Nothing is implemented until this plan is approved (step 01 of 08).
> Date: 2026-12-03

---

## 1. Workspace analysis (what already exists)

| Location | What it is | Relevance to this project |
|---|---|---|
| `D:\Software\Utilities.Tool` | Static HTML tool suite (no build), public GitHub repo, PWA | **Do not build inside it.** Reuse only the **self-hosted Noto Sans Myanmar woff2 files** (`webfonts/noto-myanmar*.woff2`, OFL licence) and the Myanmar-safe typography lessons (`--lh-mm: 1.9`). |
| `D:\Software\WebDev` | "WebDev Academy" static course site (plain JS, hash routing, Netlify/GitHub Pages) | Different product. Lessons to carry over: `robots.txt`/`sitemap.xml` pattern, SVG cover generator idea (`tools/gen-covers.js`) for **placeholder** covers. No code is copied. |
| Book-library code | **None found** — no existing "Learning Lab" project, catalog, or cover images. | Greenfield project. |

**Environment checked**
- Node **v24.11.1**, npm **11.6.2**.
- npm registry reachable through the local proxy (`HTTP(S)_PROXY=http://127.0.0.1:8118`): `vite 8.4.1`, `tailwindcss 4.3.5`, `react 19.3.1` resolved.

**Decision:** create a new, self-contained project at **`D:\Software\MyoLearningLab`** (this folder). No existing file is touched. `git init` happens only when you ask.

---

## 2. Technology stack (pinned at setup time)

| Concern | Choice | Why |
|---|---|---|
| UI | React 19 + TypeScript (strict) | Requested |
| Build | Vite 8 (`react-ts` template) | Requested; fast dev + optimized build |
| Styling | Tailwind CSS v4 via `@tailwindcss/vite` | CSS-first config (`@theme` in `index.css`), **no `tailwind.config.js`** |
| Icons | `lucide-react` | Requested; tree-shaken per icon |
| Routing | `react-router` v8 (declarative mode; v8 is current — plan originally said v7) | **One added dependency** — needed for clean, shareable URLs (`/books/oop-concept-mastery-vol-01`). Approve or reject in §11. |
| Data | `src/data/*.json` + hand-written TS validator | No schema library needed for ~10–100 books |
| Persistence | `localStorage` (versioned keys) | Favorites + preferences |
| Tests (dev only) | Vitest + @testing-library/react + jsdom | Catalog filter/sort/validation + key components |
| Lint (dev only) | ESLint from the Vite template | Already part of the template |
| Hosting | Vercel (static SPA) | Step 08; **no deploy without approval** |

Explicitly **not** added: UI kits, animation libraries (CSS transitions only), state libraries (React context is enough), CSS-in-JS, analytics, payment.

---

## 3. Folder structure

```
MyoLearningLab/
├─ PLAN.md · CLAUDE.md · README.md* · DEPLOYMENT.md* · TEST_REPORT.md*   (* = later steps)
├─ index.html                      # default meta + OG tags, theme bootstrap script (no flash)
├─ vercel.json*                    # SPA rewrites + security headers (step 08)
├─ public/
│  ├─ covers/                      # <slug>.webp cover images (you upload; none invented)
│  ├─ fonts/                       # noto-myanmar*.woff2 (copied from Utilities.Tool)
│  ├─ favicon.svg · og-default.png*
│  └─ robots.txt* · sitemap.xml*   # generated at build from site config (step 08)
├─ scripts/
│  ├─ validate-catalog.ts          # `npm run validate` — fails on bad JSON (also runs before build)
│  └─ prerender-meta.ts*           # writes dist/books/<slug>/index.html with per-book OG tags (step 08)
└─ src/
   ├─ main.tsx · App.tsx · router.tsx
   ├─ index.css                    # Tailwind v4 import, @theme tokens, dark variant, fonts
   ├─ config/
   │  └─ site.ts                   # brand, tagline, social links, contact, production URL (single source)
   ├─ data/                        # ── DATA LAYER (edit these to change content) ──
   │  ├─ books.json                # THE catalog — the only file to edit to add a book
   │  ├─ categories.json           # category ids + EN/MY labels
   │  ├─ learning-paths.json       # ordered lists of book ids
   │  └─ courses.json              # short video courses (URLs null until provided)
   ├─ types/
   │  └─ book.ts                   # Book, Category, LearningPath, Course interfaces + enums
   ├─ lib/                         # ── PURE LOGIC (no React, fully unit-tested) ──
   │  ├─ catalog.ts                # load + validate JSON → typed, frozen arrays
   │  ├─ validate.ts               # field-by-field validator, readable error list
   │  ├─ query.ts                  # search / filter / sort (pure functions)
   │  ├─ links.ts                  # Google Drive URL → preview/download/open; host allow-list
   │  ├─ storage.ts                # safe localStorage get/set (try/catch, versioned keys)
   │  └─ seo.ts                    # page title/description helpers
   ├─ hooks/
   │  ├─ useFavorites.ts · useTheme.ts · useCatalogQuery.ts (syncs filters ↔ URL query string)
   │  └─ useDocumentMeta.ts
   ├─ components/                  # ── PRESENTATION LAYER ──
   │  ├─ layout/    Navbar · MobileMenu · Footer · ThemeToggle · SkipLink · PageShell
   │  ├─ ui/        Button · LinkButton · ExternalLink · Badge · Chip · Section · Container ·
   │  │             VisuallyHidden · Skeleton
   │  ├─ book/      BookCard · BookGrid · BookCover (with generated fallback) · BookMeta ·
   │  │             BookActions · FavoriteButton · ShareButton · PdfPreview · ComingSoonBadge ·
   │  │             AccessBadge · RelatedBooks
   │  ├─ catalog/   SearchBar · CategoryFilter · FilterPanel · SortDropdown · ActiveFilters · EmptyState
   │  └─ home/      Hero · FeaturedBooks · LatestReleases · ComingSoon · LearningPaths ·
   │                VideoCourses · AboutSection
   ├─ pages/
   │  HomePage · CatalogPage · BookDetailPage · FavoritesPage · CoursesPage · AboutPage · NotFoundPage
   └─ test/        setup.ts + *.test.ts(x) colocated next to the code they test
```

Rule of thumb: **`data/` → `lib/` → `hooks/` → `components/` → `pages/`**. Components never import JSON directly; they receive typed data from `lib/catalog.ts`.

---

## 4. Data model

```ts
// src/types/book.ts
export type AccessType = 'free' | 'premium';
export type BookStatus = 'published' | 'coming-soon';
export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export interface LocalizedText { en: string | null; my: string | null; }

export interface Book {
  id: string;                    // stable, never changes (e.g. "oop-mastery-v1")
  slug: string;                  // URL segment, kebab-case, unique
  title: string;
  subtitle: string | null;
  description: LocalizedText;    // Burmese + English
  category: string;              // must exist in categories.json
  tags: string[];
  difficulty: Difficulty | null; // null = not yet decided
  author: string | null;
  volume: number | null;         // 1, 2 …
  edition: string | null;        // "Illustrated Edition", "1st Edition" …
  pageCount: number | null;
  lessonCount: number | null;
  coverImage: string | null;     // "/covers/<slug>.webp" or null → generated fallback cover
  previewUrl: string | null;     // Google Drive share/preview link
  downloadUrl: string | null;    // FREE books only — validator rejects it on premium books
  practicalZipUrl: string | null;
  videoUrl: string | null;
  accessType: AccessType;
  status: BookStatus;
  publishedAt: string | null;    // ISO date "2026-12-01"; null for coming-soon
  featured: boolean;
  learningObjectives: string[];  // added for the detail page (step 05); [] if unknown
}
```

**Validation rules (`lib/validate.ts`, run in tests + `npm run validate` + before every build)**
- Required strings non-empty; `id` and `slug` unique; slug matches `^[a-z0-9]+(-[a-z0-9]+)*$`.
- `category` exists in `categories.json`; enums match exactly.
- Every URL is `https:` and on the allow-list (`drive.google.com`, `docs.google.com`, `github.com`, `youtube.com`, `youtu.be`, `tiktok.com`, `facebook.com`) — extendable in `links.ts`.
- `accessType: "premium"` ⇒ `downloadUrl` **and** `practicalZipUrl` must be `null` (a premium URL in the bundle is public to anyone).
- `status: "coming-soon"` ⇒ `downloadUrl` must be `null`.
- `publishedAt` is a valid ISO date or `null`; numbers are positive integers or `null`.
- Validation failure = build fails with a readable list (`books.json › [3] "sql-complete-handbook" › previewUrl: host not allowed`).

**Initial catalog (step 03)** — only facts given in the brief are filled; everything else is `null`/placeholder:

| # | Title | Volume / Edition | Category (proposed) | Status |
|---|---|---|---|---|
| 1 | OOP Concept Mastery | VOL. 01 | oop | published |
| 2 | API & SDK Concept Mastery | VOL. 01 · Illustrated Edition | api | published |
| 3 | SQL Complete Handbook | — | database | published |
| 4 | JSON & API Fundamentals | — | api | published |
| 5 | Tailwind CSS v4 Handbook | — | frontend | published |
| 6 | Mobile App Release Handbook | — | mobile | published |
| 7 | DevOps Engineering Handbook | — | devops | published |
| 8 | Vibe Coding Handbook | — | ai-assisted-dev | published |
| 9 | OOP Advanced Concepts | VOL. 02 | oop | **coming-soon** |

URLs, covers, page/lesson counts, dates, prices, author, difficulty and free/premium per book stay `null` / unset until you supply them (see §11).

**Other data files**
- `categories.json` — `{ id, label: { en, my }, icon (lucide name) }`.
- `learning-paths.json` — `{ id, title: {en,my}, description, bookIds[] }`. Proposed (editable): *OOP Path* (1 → 9), *API & Data Path* (3 → 4 → 2), *Ship Your App Path* (5 → 6 → 7), *AI-assisted Dev* (8).
- `courses.json` — `{ id, title, description, platform: "tiktok"|"youtube"|…, url | null, relatedBookIds[] }`. Empty list + TikTok profile link until you provide real courses.

**localStorage keys** (namespaced + versioned, always wrapped in try/catch)
- `mll:favorites:v1` → `string[]` of book ids (unknown ids ignored on load)
- `mll:prefs:v1` → `{ theme: 'dark'|'light'|'system', contentLang: 'my'|'en' }`

---

## 5. Component architecture (key contracts)

| Component | Props (abridged) | Notes |
|---|---|---|
| `BookCard` | `book`, `isFavorite`, `onToggleFavorite` | Cover, title, category, edition/volume, access + status badges, actions. **Download button only rendered if a usable URL exists**; coming-soon → disabled "Coming Soon" label. Whole card is one link + separate favorite button (no nested interactive elements). |
| `BookGrid` | `books`, `emptyState?` | Responsive 1 → 2 → 3 → 4 columns; renders `EmptyState` when empty. |
| `BookCover` | `book`, `size` | `<img loading="lazy" decoding="async" width/height>`; on missing/broken image → **generated gradient cover** (title + volume in CSS), never a broken icon. |
| `SearchBar` | `value`, `onChange`, `onClear` | Debounced 150 ms, `type="search"`, `/` shortcut focuses it, Esc clears. |
| `CategoryFilter` | `categories`, `selected`, `onChange` | Chip group, `aria-pressed`, arrow-key roving focus. |
| `FilterPanel` | difficulty · access · status | Collapsible on mobile. |
| `SortDropdown` | `value`, `onChange` | Native `<select>` (newest · oldest · title A–Z). |
| `EmptyState` | `title`, `action?` | "No books match" + **Reset filters** button. |
| `PdfPreview` | `url` | Google Drive `/preview` iframe (lazy, sandboxed) + always-visible **Open PDF** fallback link (embeds are often blocked by cookies/3rd-party settings). |
| `ShareButton` | `url`, `title` | `navigator.share` on mobile → clipboard copy → selectable text fallback. |
| `ExternalLink` | `href`, `children` | Always `target="_blank" rel="noopener noreferrer"`; renders plain text if URL fails validation. |

**Search / filter / sort (pure, in `lib/query.ts`)**
```ts
interface CatalogQuery {
  q: string; category: string | null; difficulty: Difficulty | null;
  access: AccessType | null; status: BookStatus | null; sort: 'newest' | 'oldest' | 'title';
}
filterBooks(books, query) → Book[]   // all filters AND-combined
sortBooks(books, sort)    → Book[]   // null publishedAt sorts last; stable tie-break by title
```
- Search matches title, subtitle, EN + MY description and tags; case- and diacritic-insensitive (`normalize('NFC')`, lower-case), multi-word = all words must match.
- Query state lives in the **URL query string** (`/books?q=sql&category=database&sort=newest`) → shareable, back-button friendly.

---

## 6. Routes

| Path | Page |
|---|---|
| `/` | Home — hero, search, featured, latest releases, learning paths, video courses, coming soon, about |
| `/books` | Full catalog with search, filters, sort |
| `/books/:slug` | Book detail — cover, metadata, objectives, PDF preview, download/inquiry, share, related |
| `/favorites` | Saved books |
| `/courses` | IT short video courses |
| `/about` | About Myo’ Learning Lab |
| `*` | 404 with search + back to library |

Unknown slug → friendly "Book not found" with suggestions. Vercel `rewrites` serve `index.html` for all routes (step 08).

---

## 7. Design system

- **Palette (Tailwind v4 `@theme` tokens):** navy base `#0b1220` / surface `#111a2e`, electric blue `#3b82f6`, neon purple `#a855f7`, cyan `#22d3ee`; light mode uses slate-50 surfaces with the same accents darkened to pass contrast.
- **Contrast:** body text ≥ 4.5:1, large text/icons ≥ 3:1 in both themes — checked per token pair, not by eye.
- **Glassmorphism:** only on navbar and hero cards (`backdrop-blur` + 1px translucent border); content cards stay solid for readability and performance.
- **Typography:** system UI stack for Latin + self-hosted **Noto Sans Myanmar** for Burmese; Burmese blocks get `leading-[1.9]` (stacked diacritics). English technical terms are kept in English inside Burmese text.
- **Motion:** 150–250 ms opacity/transform transitions only; everything wrapped in `motion-safe:`; no parallax, no scroll-jacking.
- **Theme:** `dark` class on `<html>`, set by an inline script in `index.html` before paint (no flash), default = system preference.
- **Accessibility:** skip link, landmark elements, visible focus ring (cyan), `aria-live` result count ("12 books"), all icons `aria-hidden` with text labels, keyboard-only flow tested.

---

## 8. Security & honesty constraints (built in from step 02)

1. **Client-side labels are not access control.** Anything in `books.json` ships to every visitor. Premium books therefore show an **Inquiry** action (contact from `site.ts`) and the validator forbids premium download URLs. Real protection needs a server (signed/expiring links, Drive sharing restricted to buyers) — out of scope until you decide on a payment/fulfilment method.
2. No secrets in the repo or bundle; `.env*` git-ignored; nothing needs an API key.
3. External links: allow-listed hosts, `https:` only, `noopener noreferrer`.
4. No fabricated data: no fake download counts, ratings, reviews, user stats, Facebook URL, prices, or page counts. Missing values render as "—" or are hidden.
5. CSP + security headers in `vercel.json` (step 08): `frame-src https://drive.google.com https://docs.google.com`, `object-src 'none'`, `X-Content-Type-Options`, `Referrer-Policy`.

---

## 9. Feature roadmap (maps to your prompts 02–08)

| Step | Deliverable | Done when |
|---|---|---|
| **02 Setup & UI** | Vite+React+TS+Tailwind v4 scaffold, tokens, layout (Navbar, mobile menu, Footer, ThemeToggle), Home sections with static sample wiring, dark/light | `npm run build` + `npm run lint` clean; files created/changed reported |
| **03 Catalog** | `types/book.ts`, `books.json` (9 books), `categories.json`, validator + `npm run validate`, `docs/ADDING_BOOKS.md` | Validator tests pass; deliberately broken entry fails the build |
| **04 Catalog UI** | BookCard/Grid, SearchBar, CategoryFilter, FilterPanel, SortDropdown, EmptyState, favorites, URL-synced query | Vitest suite for filter/sort/combined queries passes (actually executed) |
| **05 Detail page** | `/books/:slug`, PdfPreview + Open PDF fallback, download / practical ZIP, premium Inquiry, Share, Favorite, Related | Missing-data and bad-URL cases render gracefully (tests) |
| **06 Branding** | `site.ts`, About, Video Courses, Learning Paths, Favorites page, New / Coming Soon sections, TikTok link, Facebook = `null` until given | No invented links/stats; all earlier features still work |
| **07 QA & security** | Full audit (types, build, links, a11y, responsive, themes, secrets, perf), minimal fixes, `TEST_REPORT.md` | Report lists only checks that actually ran, with output |
| **08 SEO & deploy prep** | Titles/descriptions, OG tags, per-book prerendered meta, favicon, robots.txt + sitemap from `site.productionUrl`, `vercel.json`, error boundary, `README.md`, `DEPLOYMENT.md` | Production-readiness report; **no external deploy without your approval** |

**Performance budget:** initial JS ≤ 120 KB gzip, LCP image = hero (no cover images above the fold on mobile), covers ≤ 60 KB WebP, routes lazy-loaded (`BookDetailPage`, `CoursesPage`).

**Later / out of scope now:** payments, accounts, server-side premium delivery, CMS/admin UI, PWA offline mode, Burmese full-UI translation (UI chrome is English; book content bilingual).

---

## 10. Known limitations to accept up-front

- **Google Drive embeds** can be blocked (third-party cookies, Drive "preview disabled", files > 100 MB show a virus-scan page). The "Open PDF" link is always shown.
- **Social share previews** (Facebook/TikTok/Telegram) read static HTML only; the per-book prerender script in step 08 solves this without SSR.
- **localStorage** favorites are per-browser/device; clearing site data clears them.

---

## 11. Decisions needed from you before / during implementation

| # | Question | Default if you don't answer |
|---|---|---|
| 1 | Approve project location `D:\Software\MyoLearningLab`? | Use it |
| 2 | Approve **react-router** as the one extra runtime dependency? | Use it |
| 3 | Which books are **free** and which **premium**? | All `free`, URLs `null` (no download buttons appear until URLs are added) |
| 4 | Author name to show (e.g. "Myo")? | `null` (hidden) |
| 5 | Difficulty per book? | `null` (filter shows only books that have it) |
| 6 | Contact method for premium inquiries (email / Facebook page / Telegram)? | Inquiry button hidden until set in `site.ts` |
| 7 | Facebook page URL? | `null` — icon hidden |
| 8 | Production domain (needed for sitemap, canonical, OG URLs) | Placeholder `https://example.vercel.app`, flagged in step 08 |
| 9 | Do you have cover images and Drive links ready now, or add them later? | Generated fallback covers; no links |
| 10 | Should UI text (menus/buttons) also have a Burmese toggle, or only book descriptions? | Descriptions bilingual, UI English |
