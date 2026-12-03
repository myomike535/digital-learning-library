import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { site } from '../config/site';
import { absoluteUrl, DEFAULT_OG_IMAGE, fullTitle } from '../lib/seo';

interface MetaOptions {
  /** Ask search engines not to index this page (e.g. 404, personal pages). */
  noindex?: boolean;
  type?: 'website' | 'book';
  image?: string | null;
}

function setMeta(attr: 'name' | 'property', key: string, content: string | null) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (content === null) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

function setCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.rel = 'canonical';
    document.head.appendChild(el);
  }
  el.href = href;
}

/**
 * Keeps <title>, description, canonical, robots and Open Graph tags in sync with
 * the current route. Crawlers that don't run JavaScript get the same tags from the
 * prerendered HTML (scripts/prerender.ts).
 */
export function useDocumentMeta(title: string | null, description?: string | null, options: MetaOptions = {}) {
  const { pathname } = useLocation();
  const { noindex = false, type = 'website', image = null } = options;

  useEffect(() => {
    const ctx = { siteName: site.name, siteTitle: site.title };
    const pageTitle = fullTitle(title, ctx);
    const desc = description ?? `${site.tagline} ${site.description}`;
    const base = site.productionUrl ?? window.location.origin;
    const url = absoluteUrl(base, pathname)!;
    const imageUrl = absoluteUrl(base, image ?? DEFAULT_OG_IMAGE)!;

    document.title = pageTitle;
    setMeta('name', 'description', desc);
    setMeta('name', 'robots', noindex ? 'noindex' : null);
    setCanonical(url);
    setMeta('property', 'og:type', type);
    setMeta('property', 'og:title', pageTitle);
    setMeta('property', 'og:description', desc);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:image', imageUrl);
    setMeta('name', 'twitter:title', pageTitle);
    setMeta('name', 'twitter:description', desc);
    setMeta('name', 'twitter:image', imageUrl);
  }, [title, description, pathname, noindex, type, image]);
}
