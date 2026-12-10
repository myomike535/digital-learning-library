/**
 * Runs after `vite build`. Writes one HTML file per route with the right <title>,
 * description, canonical and Open Graph tags, so link previews (Facebook, TikTok,
 * Telegram…) and search engines see real metadata without running JavaScript.
 * Also writes robots.txt and sitemap.xml.
 *
 * The production URL comes from src/config/site.ts → SITE_URL → Vercel's
 * VERCEL_PROJECT_PRODUCTION_URL (see src/lib/seo.ts › resolveSiteUrl). It is never guessed.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { site } from '../src/config/site.ts';
import { validateCatalog } from '../src/lib/validate.ts';
import {
  bookDescription,
  bookJsonLd,
  buildRobotsTxt,
  buildSitemapXml,
  absoluteUrl,
  renderHeadTags,
  resolveSiteUrl,
  type PageMeta,
} from '../src/lib/seo.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const readJson = (path: string): unknown => JSON.parse(readFileSync(join(root, path), 'utf8'));

const template = readFileSync(join(dist, 'index.html'), 'utf8');
const SEO_BLOCK = /<!--seo:start-->[\s\S]*?<!--seo:end-->/;
if (!SEO_BLOCK.test(template)) {
  console.error('✖ dist/index.html has no <!--seo:start--> … <!--seo:end--> block. Check index.html.');
  process.exit(1);
}

const siteUrl = resolveSiteUrl(site.productionUrl, process.env);
// Vercel preview deployments must not be indexed.
const allowIndexing = process.env.VERCEL_ENV !== 'preview';
const ctx = { siteUrl, siteName: site.name, siteTitle: site.title };

const { books, categories } = validateCatalog(readJson('src/data/books.json'), readJson('src/data/categories.json'));
const categoryLabel = (id: string) => categories.find((c) => c.id === id)?.label.en;

const defaultDescription = `${site.tagline} ${site.description}`;
const pages: Array<PageMeta & { sitemap: boolean; lastmod?: string | null }> = [
  { path: '/', title: null, description: defaultDescription, sitemap: true },
  { path: '/books', title: 'Library', description: 'Search and browse every handbook in the Myo’ Learning Lab digital library.', sitemap: true },
  { path: '/courses', title: 'Video courses', description: 'Short IT video courses from Myo’ Learning Lab.', sitemap: true },
  { path: '/tools', title: 'Free tools', description: 'Free browser tools for learning English, coding, studying and Dhamma — no sign-up, your data stays on your device.', sitemap: true },
  { path: '/about', title: 'About', description: site.mission.en, sitemap: true },
  { path: '/favorites', title: 'Saved books', description: 'Books you saved in the Myo’ Learning Lab library.', noindex: true, sitemap: false },
  ...books.map((book) => {
    const path = `/books/${book.slug}`;
    return {
      path,
      title: book.title,
      description: bookDescription(book, categoryLabel(book.category), site.name),
      type: 'book' as const,
      image: book.coverImage,
      jsonLd: bookJsonLd(book, absoluteUrl(siteUrl, path), site.name),
      sitemap: true,
      lastmod: book.publishedAt,
    };
  }),
];

for (const page of pages) {
  const html = template.replace(SEO_BLOCK, `<!--seo:start-->\n    ${renderHeadTags(page, ctx)}\n    <!--seo:end-->`);
  const file = page.path === '/' ? join(dist, 'index.html') : join(dist, page.path, 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

writeFileSync(join(dist, 'robots.txt'), buildRobotsTxt(siteUrl, allowIndexing));
rmSync(join(dist, 'sitemap.xml'), { force: true }); // never leave a stale sitemap behind
if (siteUrl && allowIndexing) {
  writeFileSync(join(dist, 'sitemap.xml'), buildSitemapXml(siteUrl, pages.filter((p) => p.sitemap)));
}

console.log(`✔ Prerendered ${pages.length} pages.`);
if (!allowIndexing) console.log('ℹ Preview build: robots.txt blocks indexing and no sitemap is written.');
else if (siteUrl) console.log(`✔ robots.txt + sitemap.xml written for ${siteUrl}`);
else {
  console.log(
    'ℹ Production URL unknown — canonical/og:url tags and sitemap.xml were skipped.\n' +
      '  Set site.productionUrl in src/config/site.ts or the SITE_URL environment variable (Vercel sets it automatically for production builds).',
  );
}
