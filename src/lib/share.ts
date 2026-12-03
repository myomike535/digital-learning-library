import { site } from '../config/site';

/**
 * Absolute URL for a book page. Uses the configured production domain when set,
 * otherwise the current origin (local dev / preview deployments).
 */
export function bookUrl(slug: string, origin: string = window.location.origin, productionUrl = site.productionUrl): string {
  const base = (productionUrl ?? origin).replace(/\/+$/, '');
  return `${base}/books/${encodeURIComponent(slug)}`;
}
