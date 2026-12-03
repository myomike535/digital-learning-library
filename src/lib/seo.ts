/**
 * SEO helpers shared by the browser (hooks/useDocumentMeta) and the build-time
 * prerender script (scripts/prerender.ts). Imported by Node directly, so keep it
 * dependency-free with explicit `.ts` relative imports.
 */
import type { Book } from '../types/book.ts';

export interface PageMeta {
  /** Route path, e.g. "/books/sql-complete-handbook". */
  path: string;
  /** Page title without the site name (`null` = home page). */
  title: string | null;
  description: string;
  type?: 'website' | 'book';
  /** Site-relative ("/og-default.png") or absolute image URL. */
  image?: string | null;
  noindex?: boolean;
  jsonLd?: Record<string, unknown> | null;
}

export interface SiteMetaContext {
  siteUrl: string | null;
  siteName: string;
  siteTitle: string;
}

export const DEFAULT_OG_IMAGE = '/og-default.png';

export function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/** "Library · Myo’ Learning Lab", or the full site title for the home page. */
export function fullTitle(title: string | null, ctx: Pick<SiteMetaContext, 'siteName' | 'siteTitle'>): string {
  return title ? `${title} · ${ctx.siteName}` : ctx.siteTitle;
}

/** Joins a site URL and a path; returns `null` when the site URL is unknown. */
export function absoluteUrl(siteUrl: string | null, path: string): string | null {
  if (!siteUrl) return null;
  if (/^https?:\/\//.test(path)) return path;
  return `${siteUrl.replace(/\/+$/, '')}${path.startsWith('/') ? path : `/${path}`}`;
}

/**
 * Production URL, in priority order:
 * 1. `site.productionUrl` in src/config/site.ts
 * 2. `SITE_URL` environment variable
 * 3. Vercel's `VERCEL_PROJECT_PRODUCTION_URL` (production builds only)
 * Never guessed — `null` when none is available.
 */
export function resolveSiteUrl(configured: string | null, env: Record<string, string | undefined>): string | null {
  const candidates = [
    configured,
    env.SITE_URL,
    env.VERCEL_ENV === 'production' && env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : null,
  ];
  for (const candidate of candidates) {
    if (!candidate) continue;
    try {
      const url = new URL(candidate);
      if (url.protocol === 'https:' || url.hostname === 'localhost') return url.origin;
    } catch {
      /* ignore invalid values */
    }
  }
  return null;
}

/** `<head>` tags for one page (title, description, canonical, Open Graph, Twitter, robots, JSON-LD). */
export function renderHeadTags(meta: PageMeta, ctx: SiteMetaContext): string {
  const title = escapeHtml(fullTitle(meta.title, ctx));
  const description = escapeHtml(meta.description);
  const url = absoluteUrl(ctx.siteUrl, meta.path);
  const image = absoluteUrl(ctx.siteUrl, meta.image ?? DEFAULT_OG_IMAGE) ?? (meta.image ?? DEFAULT_OG_IMAGE);
  const tags = [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    meta.noindex ? '<meta name="robots" content="noindex" />' : null,
    url ? `<link rel="canonical" href="${escapeHtml(url)}" />` : null,
    `<meta property="og:site_name" content="${escapeHtml(ctx.siteName)}" />`,
    `<meta property="og:type" content="${meta.type === 'book' ? 'book' : 'website'}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    url ? `<meta property="og:url" content="${escapeHtml(url)}" />` : null,
    `<meta property="og:image" content="${escapeHtml(image)}" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${description}" />`,
    `<meta name="twitter:image" content="${escapeHtml(image)}" />`,
    meta.jsonLd
      ? `<script type="application/ld+json">${JSON.stringify(meta.jsonLd).replace(/</g, '\\u003c')}</script>`
      : null,
  ];
  return tags.filter(Boolean).join('\n    ');
}

/* ------------------------------ books ------------------------------ */

export function volumeEdition(book: Pick<Book, 'volume' | 'edition'>): string | null {
  const parts: string[] = [];
  if (book.volume !== null) parts.push(`VOL. ${String(book.volume).padStart(2, '0')}`);
  if (book.edition) parts.push(book.edition);
  return parts.length ? parts.join(' · ') : null;
}

/** The real English description, or a neutral factual line built from known fields. */
export function bookDescription(book: Book, categoryLabel: string | undefined, siteName: string): string {
  if (book.description.en) return book.description.en;
  const head = [book.title, volumeEdition(book)].filter(Boolean).join(' — ');
  return `${head}${categoryLabel ? ` · ${categoryLabel}` : ''} · ${siteName} digital library.`;
}

/** schema.org/Book data — only fields we actually know. */
export function bookJsonLd(book: Book, url: string | null, siteName: string): Record<string, unknown> {
  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Book',
    name: book.title,
    publisher: { '@type': 'Organization', name: siteName },
  };
  if (url) data.url = url;
  if (book.description.en) data.description = book.description.en;
  if (book.author) data.author = { '@type': 'Person', name: book.author };
  if (book.edition) data.bookEdition = book.edition;
  if (book.pageCount) data.numberOfPages = book.pageCount;
  if (book.publishedAt) data.datePublished = book.publishedAt;
  if (book.tags.length) data.keywords = book.tags.join(', ');
  return data;
}

/* ------------------------- robots & sitemap ------------------------- */

export function buildRobotsTxt(siteUrl: string | null, allowIndexing: boolean): string {
  if (!allowIndexing) return 'User-agent: *\nDisallow: /\n';
  const lines = ['User-agent: *', 'Allow: /', 'Disallow: /favorites'];
  const sitemap = absoluteUrl(siteUrl, '/sitemap.xml');
  if (sitemap) lines.push('', `Sitemap: ${sitemap}`);
  return `${lines.join('\n')}\n`;
}

export function buildSitemapXml(siteUrl: string, entries: ReadonlyArray<{ path: string; lastmod?: string | null }>): string {
  const urls = entries
    .map((e) => {
      const loc = escapeHtml(absoluteUrl(siteUrl, e.path)!);
      return `  <url>\n    <loc>${loc}</loc>${e.lastmod ? `\n    <lastmod>${e.lastmod}</lastmod>` : ''}\n  </url>`;
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
