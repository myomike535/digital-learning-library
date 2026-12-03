import { isValidIsoDate } from './validate';

const dateFormatter = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

/** "2026-12-01" → "1 Dec 2026". Returns `null` for missing/invalid dates. */
export function formatDate(iso: string | null): string | null {
  if (!isValidIsoDate(iso)) return null;
  return dateFormatter.format(new Date(`${iso}T00:00:00Z`));
}

/** Simple English plural: plural(1, 'page') → "1 page", plural(12, 'page') → "12 pages". */
export function plural(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}
