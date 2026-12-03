# Deployment & maintenance

This guide covers everything needed to run, update and publish **Myo’ Learning Lab**.
The repository is `github.com/myomike535/digital-learning-library` and the host is **Vercel**.

---

## 1. Local development setup

1. Install **Node.js 24 LTS** (22.18 or newer also works).
2. Clone the repository and install dependencies:

   ```bash
   git clone https://github.com/myomike535/digital-learning-library.git
   cd digital-learning-library
   npm install
   npm run dev
   ```

3. Open <http://localhost:5173>.

Before every commit, run:

```bash
npm run validate && npm test && npm run build
```

If `npm install` fails behind a company proxy, set `HTTP_PROXY` and `HTTPS_PROXY` for your network.

---

## 2. How to add new books

1. Copy a template from [docs/ADDING_BOOKS.md](docs/ADDING_BOOKS.md#templates) to the end of `src/data/books.json`.
2. Fill in what you know. Leave everything else as `null`.
3. Run `npm run validate`. Fix anything marked `✖` until you see `✔ Catalog OK`.
4. Check the book locally with `npm run dev` at `/books/<slug>`.
5. Publish it (see [section 7](#7-how-to-publish-future-updates)).

Use the `id` / `slug` rules, the premium rules and the error table in ADDING_BOOKS.md.

---

## 3. How to update Google Drive links

1. In Google Drive: right-click the PDF → **Share** → General access **Anyone with the link** → **Viewer** → **Copy link**.
2. Paste the link exactly as copied into `previewUrl`, and into `downloadUrl` for free books:

   ```json
   "previewUrl": "https://drive.google.com/file/d/1AbCdEf.../view?usp=sharing",
   "downloadUrl": "https://drive.google.com/file/d/1AbCdEf.../view?usp=sharing",
   ```

   The site turns it into an embedded preview, an *Open PDF* link and a direct download link.
3. **To replace a PDF without changing the link:** in Drive use **⋮ → File information → Manage versions → Upload new version**.
   `books.json` doesn't change.
4. **Source code ZIP:** put a GitHub archive link or a Drive link in `practicalZipUrl`.
5. Run `npm run validate`, then publish.

Allowed link hosts are Google Drive/Docs, GitHub, YouTube, TikTok, Facebook and Telegram.
To add another host, edit `ALLOWED_LINK_HOSTS` in `src/lib/links.ts`.

---

## 4. How to upload cover images

1. Export the cover as **WebP**, portrait **3 : 4**, about **600 × 800 px** and **60 KB or less**.
   Squoosh (squoosh.app) or `ImageCompressor.html` in Utilities.Tool both work.
2. Name the file after the book's slug, in lower case with no spaces: `public/covers/sql-complete-handbook.webp`.
3. In `books.json`, set `"coverImage": "/covers/sql-complete-handbook.webp"`.
4. Run `npm run validate`. It reports an error if the file is missing.

Books without a cover get a generated gradient cover automatically.

---

## 5. How to configure social links

Edit [`src/config/site.ts`](src/config/site.ts):

```ts
social: {
  tiktok: 'https://www.tiktok.com/@myolearninglab',
  facebook: 'https://www.facebook.com/<your-page>',   // currently null → hidden
},
contact: {                                          // premium "inquiry" buttons
  email: 'you@example.com',
  facebook: 'https://m.me/<your-page>',
  telegram: 'https://t.me/<your-username>',
},
productionUrl: 'https://your-domain.com',           // see section 6
```

- Any value left as `null` is hidden everywhere on the site.
- Links must be `https://` on an allowed host.
- The same file holds the brand name, tagline and mission text (English and Burmese).

---

## 6. How to deploy to Vercel

### First deployment (one time)

1. Sign in at <https://vercel.com> with GitHub. The free Hobby plan is enough.
2. **Add New… → Project → Import** `myomike535/digital-learning-library`.
3. Vercel reads [`vercel.json`](vercel.json) and needs no changes. It uses:
   - Framework: **Vite**
   - Install command: `npm ci`
   - Build command: `npm run build`
   - Output directory: `dist`
4. **Settings → General → Node.js Version: 24.x** (22.x also works).
5. Click **Deploy**. You get a URL such as `https://digital-learning-library.vercel.app`.

No environment variables are required. Vercel provides `VERCEL_PROJECT_PRODUCTION_URL` automatically, and the build uses it for canonical URLs, Open Graph tags and `sitemap.xml`.

### Custom domain (optional)

1. **Settings → Domains → Add**, then follow the DNS instructions.
2. Make the canonical URL point at the custom domain. Do **one** of these:
   - set `productionUrl` in `src/config/site.ts`, **or**
   - add the environment variable `SITE_URL=https://your-domain.com` (Settings → Environment Variables, Production).
3. Redeploy.

### What happens on Vercel

| Build type | Trigger | Indexing |
|---|---|---|
| **Production** | Push to `main` | `robots.txt` allows indexing and `sitemap.xml` is generated |
| **Preview** | Push to another branch, or a pull request | `robots.txt` blocks all crawlers, so previews never appear in search results |

`vercel.json` also sets:

- **SPA routing.** Prerendered pages are served first, and any other path falls back to `index.html`.
- **Long-term caching** for `/assets/*` and `/fonts/*`. Their file names change on every build.
- **Security headers**: CSP, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` and HSTS.
  The CSP allows frames only from Google Drive/Docs.

### After the first deploy, check

- [ ] Home, `/books`, a book page and `/about` load, and a book link opened directly in a new tab works.
- [ ] View the page source of a book page: `<title>`, `og:title` and `og:url` match the book.
- [ ] `https://<domain>/robots.txt` and `/sitemap.xml` exist and use your domain.
- [ ] Paste a book URL into the Facebook Sharing Debugger (developers.facebook.com/tools/debug) and check the preview.
- [ ] Optional: add the site to Google Search Console and submit `sitemap.xml`.

---

## 7. How to publish future updates

```bash
# 1. edit books.json / site.ts / covers …
npm run validate          # data OK?
npm test                  # nothing broken?
npm run build             # production build OK?

# 2. publish
git add -A
git commit -m "Add Git Handbook"
git push                  # → Vercel deploys main to production in ~1 minute
```

For bigger changes, push to a branch first. Vercel creates a **preview URL** where you can check the change, and then you merge to `main`.

**Rollback:** in Vercel → **Deployments**, open an earlier deployment → **⋯ → Promote to Production** (Instant Rollback).

Visitors with the site already open get the new version on their next page load. If an old tab tries to load files from a previous deploy, the site reloads itself once.

---

## Maintenance notes

- **Dependencies.** Run `npm outdated` every few months, update, then run the full check.
  TypeScript is pinned to `~6.0` until typescript-eslint supports TS 7.
- **Brand images.**
  - `public/og-default.png` is the 1200 × 630 social preview.
  - `apple-touch-icon.png`, `icon-192.png` and `icon-512.png` are the app icons.
  - `favicon.svg` is the tab icon.
  - Replace any of them with an image of the same size and file name.
- **Known limitations.**
  - Unknown URLs return HTTP 200 with a "Page not found" screen that carries `noindex` (a "soft 404"), because this is a single-page app without a server.
  - Favorites are stored per browser and per device.
  - Google Drive previews can be blocked by some browsers. The *Open PDF* link always works.
  - "Premium" is a label, not access control. See [docs/PREMIUM_ACCESS.md](docs/PREMIUM_ACCESS.md).
