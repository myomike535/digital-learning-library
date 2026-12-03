import { describe, expect, it } from 'vitest';
import { getBookBySlug } from './catalog';
import {
  absoluteUrl,
  bookDescription,
  bookJsonLd,
  buildRobotsTxt,
  buildSitemapXml,
  escapeHtml,
  renderHeadTags,
  resolveSiteUrl,
} from './seo';

const ctx = { siteUrl: 'https://lab.example.com', siteName: 'Myo’ Learning Lab', siteTitle: 'Myo’ Learning Lab — Digital Learning Library' };

describe('resolveSiteUrl', () => {
  it('prefers the configured URL, then SITE_URL, then Vercel production', () => {
    expect(resolveSiteUrl('https://a.example.com/', { SITE_URL: 'https://b.example.com' })).toBe('https://a.example.com');
    expect(resolveSiteUrl(null, { SITE_URL: 'https://b.example.com' })).toBe('https://b.example.com');
    expect(resolveSiteUrl(null, { VERCEL_ENV: 'production', VERCEL_PROJECT_PRODUCTION_URL: 'lab.vercel.app' })).toBe('https://lab.vercel.app');
  });

  it('never guesses: previews, http and junk give null', () => {
    expect(resolveSiteUrl(null, {})).toBeNull();
    expect(resolveSiteUrl(null, { VERCEL_ENV: 'preview', VERCEL_PROJECT_PRODUCTION_URL: 'lab.vercel.app' })).toBeNull();
    expect(resolveSiteUrl('http://insecure.example.com', {})).toBeNull();
    expect(resolveSiteUrl(null, { SITE_URL: 'not a url' })).toBeNull();
  });
});

describe('renderHeadTags', () => {
  it('renders title, description, canonical, OG and Twitter tags', () => {
    const html = renderHeadTags({ path: '/books/sql', title: 'SQL', description: 'All about SQL' }, ctx);
    expect(html).toContain('<title>SQL · Myo’ Learning Lab</title>');
    expect(html).toContain('<link rel="canonical" href="https://lab.example.com/books/sql" />');
    expect(html).toContain('<meta property="og:url" content="https://lab.example.com/books/sql" />');
    expect(html).toContain('<meta property="og:image" content="https://lab.example.com/og-default.png" />');
    expect(html).toContain('<meta name="twitter:card" content="summary_large_image" />');
    expect(html).not.toContain('robots');
  });

  it('uses the full site title on the home page', () => {
    expect(renderHeadTags({ path: '/', title: null, description: 'x' }, ctx)).toContain(`<title>${ctx.siteTitle}</title>`);
  });

  it('omits canonical/og:url when the site URL is unknown', () => {
    const html = renderHeadTags({ path: '/about', title: 'About', description: 'x' }, { ...ctx, siteUrl: null });
    expect(html).not.toContain('canonical');
    expect(html).not.toContain('og:url');
    expect(html).toContain('<meta property="og:image" content="/og-default.png" />');
  });

  it('escapes HTML in every value and in JSON-LD', () => {
    const html = renderHeadTags(
      { path: '/x', title: '<script>alert(1)</script>', description: '"quoted" & <b>', jsonLd: { name: '</script><script>x' } },
      ctx,
    );
    expect(html).not.toContain('<script>alert');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).toContain('&quot;quoted&quot; &amp; &lt;b&gt;');
    expect(html).toContain('\\u003c/script>\\u003cscript>x');
  });

  it('adds noindex and book type when asked', () => {
    const html = renderHeadTags({ path: '/favorites', title: 'Saved', description: 'x', noindex: true, type: 'book' }, ctx);
    expect(html).toContain('<meta name="robots" content="noindex" />');
    expect(html).toContain('<meta property="og:type" content="book" />');
  });
});

describe('book SEO data', () => {
  const book = getBookBySlug('api-sdk-concept-mastery-vol-01')!;

  it('builds a factual description when none is written', () => {
    expect(bookDescription(book, 'APIs & SDKs', 'Lab')).toBe('API & SDK Concept Mastery — VOL. 01 · Illustrated Edition · APIs & SDKs · Lab digital library.');
    expect(bookDescription({ ...book, description: { en: 'Real text', my: null } }, 'x', 'Lab')).toBe('Real text');
  });

  it('only includes known fields in JSON-LD', () => {
    const data = bookJsonLd(book, 'https://lab.example.com/books/x', 'Lab');
    expect(data).toMatchObject({ '@type': 'Book', name: 'API & SDK Concept Mastery', bookEdition: 'Illustrated Edition', url: 'https://lab.example.com/books/x' });
    expect(data).not.toHaveProperty('author');
    expect(data).not.toHaveProperty('numberOfPages');
    expect(data).not.toHaveProperty('datePublished');
  });
});

describe('robots.txt & sitemap.xml', () => {
  it('allows indexing (except /favorites) and points to the sitemap', () => {
    expect(buildRobotsTxt('https://lab.example.com', true)).toBe('User-agent: *\nAllow: /\nDisallow: /favorites\n\nSitemap: https://lab.example.com/sitemap.xml\n');
    expect(buildRobotsTxt(null, true)).not.toContain('Sitemap');
  });

  it('blocks everything on preview builds', () => {
    expect(buildRobotsTxt('https://lab.example.com', false)).toBe('User-agent: *\nDisallow: /\n');
  });

  it('writes valid sitemap entries with optional lastmod', () => {
    const xml = buildSitemapXml('https://lab.example.com', [{ path: '/' }, { path: '/books/a&b', lastmod: '2026-12-01' }]);
    expect(xml).toContain('<loc>https://lab.example.com/</loc>');
    expect(xml).toContain('<loc>https://lab.example.com/books/a&amp;b</loc>\n    <lastmod>2026-12-01</lastmod>');
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
  });

  it('joins URLs safely', () => {
    expect(absoluteUrl('https://a.com/', '/x')).toBe('https://a.com/x');
    expect(absoluteUrl('https://a.com', 'x')).toBe('https://a.com/x');
    expect(absoluteUrl(null, '/x')).toBeNull();
    expect(escapeHtml(`'`)).toBe('&#39;');
  });
});
