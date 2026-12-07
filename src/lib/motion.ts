/**
 * Motion helpers. All motion is CSS / View Transitions — no animation library.
 * Everything respects `prefers-reduced-motion` (see index.css).
 */

/** Shared `view-transition-name` for a book cover, so it glides from a card to the detail page. */
export function coverTransitionName(slug: string): string {
  // Slugs are already lowercase-hyphen; strip anything else so the name is always a valid CSS ident.
  return `book-cover-${slug.replace(/[^a-z0-9-]/gi, '')}`;
}

/** Only plain left-clicks navigate in this tab — new-tab clicks must not tag the cover. */
export function isPlainLeftClick(e: { button: number; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; altKey: boolean }) {
  return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
}
