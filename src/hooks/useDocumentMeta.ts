import { useEffect } from 'react';
import { site } from '../config/site';

/** Sets the page title (and description) for the current route. */
export function useDocumentMeta(title: string | null, description?: string | null) {
  useEffect(() => {
    document.title = title ? `${title} · ${site.name}` : site.title;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (meta) meta.content = description ?? `${site.tagline} ${site.description}`;
  }, [title, description]);
}
