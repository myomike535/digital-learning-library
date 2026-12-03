/**
 * Icon names allowed in categories.json → "icon". The React map in
 * components/book/CategoryIcon.tsx must cover exactly this list (TypeScript enforces it).
 * Imported by the Node validation script, so keep this file dependency-free.
 */
export const CATEGORY_ICON_NAMES = [
  'boxes',
  'plug',
  'database',
  'palette',
  'smartphone',
  'server-cog',
  'sparkles',
  'code',
  'book-open',
] as const;

export type CategoryIconName = (typeof CATEGORY_ICON_NAMES)[number];

export function isCategoryIconName(value: unknown): value is CategoryIconName {
  return typeof value === 'string' && (CATEGORY_ICON_NAMES as readonly string[]).includes(value);
}
