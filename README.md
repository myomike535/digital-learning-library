# Myo’ Learning Lab — Digital Learning Library

> **One Library. Unlimited Learning.**

A fast, accessible digital library of IT handbooks, practical source code and short video courses.
Book descriptions are in Burmese and English, and technical terms stay in English.

**Stack:** React 19 · TypeScript · Vite 8 · Tailwind CSS v4 · lucide-react · react-router · Vitest

---

## Features

- **Catalog**
  - Search by title, description and tags.
  - Filter by category, difficulty, free/premium and availability, and sort by newest, oldest or title.
  - Filters are kept in the URL, so you can share a filtered view.
- **Book pages** (`/books/<slug>`)
  - Cover, metadata, learning objectives and related books.
  - Google Drive PDF preview with an *Open PDF* fallback.
  - Safe download links, a share button, and saving to favorites.
- **Premium books** show an inquiry action instead of a download. See [docs/PREMIUM_ACCESS.md](docs/PREMIUM_ACCESS.md).
- **Learning paths**, a **video courses** section, and **About**, **Saved** and **Courses** pages.
- **Dark and light mode**, responsive layout, keyboard friendly, and Burmese Unicode font (Noto Sans Myanmar, self-hosted).
- **SEO**
  - Every page is prerendered with its own title, description, Open Graph tags and canonical URL.
  - `robots.txt` and `sitemap.xml` are generated from the configured domain.
- **Data checks**: `npm run build` refuses to build if the catalog has errors.
- **No backend, no tracking.** Favorites and preferences stay in the visitor's browser (`localStorage`).

## Quick start

Requires **Node.js 22.18 or newer** (Node 24 recommended).

```bash
npm install
npm run dev          # http://localhost:5173
```

| Command | What it does |
|---|---|
| `npm run dev` | Development server with hot reload |
| `npm run validate` | Check the catalog data files (`-- --verbose` lists missing optional info) |
| `npm test` | Run the test suite (Vitest) |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
| `npm run build` | Validate → type-check → build → prerender pages into `dist/` |
| `npm run preview` | Serve the production build locally |

## Editing content (no coding needed)

| To change… | Edit |
|---|---|
| Books | [`src/data/books.json`](src/data/books.json) |
| Categories | [`src/data/categories.json`](src/data/categories.json) |
| Learning paths | [`src/data/learning-paths.json`](src/data/learning-paths.json) |
| Video courses | [`src/data/courses.json`](src/data/courses.json) |
| Brand, tagline, social links, contact, domain | [`src/config/site.ts`](src/config/site.ts) |
| Cover images | `public/covers/<slug>.webp` |

Step-by-step guides:

- [docs/ADDING_BOOKS.md](docs/ADDING_BOOKS.md): books, Drive links, covers, learning paths, courses, social links
- [DEPLOYMENT.md](DEPLOYMENT.md): Vercel deployment and publishing updates
- [docs/PREMIUM_ACCESS.md](docs/PREMIUM_ACCESS.md): what "premium" can and can't protect

## Project structure

```
src/
  config/site.ts        brand, social links, contact, production URL
  data/*.json           content (validated before every build)
  lib/                  pure logic: validation, search/filter/sort, links, SEO, favorites
  hooks/                React hooks (query ↔ URL, favorites, theme, page metadata)
  components/           UI (layout, book, catalog, home, courses, ui)
  pages/                route pages (lazy-loaded except Home / 404)
scripts/
  validate-catalog.ts   `npm run validate`
  prerender.ts          per-page HTML, robots.txt, sitemap.xml (runs after vite build)
public/                 favicon, icons, OG image, fonts, covers, theme-init.js
vercel.json             SPA routing, caching and security headers
```

Developer conventions are in [CLAUDE.md](CLAUDE.md), and the original plan is in [PLAN.md](PLAN.md).

## Privacy & security

- No accounts, cookies, analytics or third-party scripts.
- Google Drive is contacted only when a visitor clicks **Load preview** or opens a link.
- All external links are `https`-only and limited to an allow-list of hosts, and open with `rel="noopener noreferrer"`.
- A strict Content-Security-Policy is set in `vercel.json`.
