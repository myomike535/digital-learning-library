/**
 * External-link safety + Google Drive helpers.
 * Also imported by the Node validation script — keep it dependency-free.
 */

/** Hosts that book/course/social links may point to. Extend deliberately. */
export const ALLOWED_LINK_HOSTS = [
  'drive.google.com',
  'docs.google.com',
  'github.com',
  'youtube.com',
  'youtu.be',
  'tiktok.com',
  'facebook.com',
  'm.me',
  't.me',
  // Official documentation linked from course lessons.
  'docs.python.org',
] as const;

function hostAllowed(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return ALLOWED_LINK_HOSTS.some((allowed) => host === allowed || host.endsWith(`.${allowed}`));
}

/** True for absolute https URLs on an allow-listed host. */
export function isSafeExternalUrl(value: string | null | undefined): value is string {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && hostAllowed(url.hostname);
  } catch {
    return false;
  }
}

/* ------------------------- Google Drive ------------------------- */

const DRIVE_ID = /^[A-Za-z0-9_-]{10,}$/;

/**
 * Extracts the file id from the usual Drive link shapes:
 *   https://drive.google.com/file/d/<ID>/view?usp=sharing
 *   https://drive.google.com/file/u/0/d/<ID>/preview
 *   https://drive.google.com/open?id=<ID>
 *   https://drive.google.com/uc?export=download&id=<ID>
 * Returns `null` for anything else (including Google Docs editor links).
 */
export function getDriveFileId(value: string | null | undefined): string | null {
  if (!isSafeExternalUrl(value)) return null;
  const url = new URL(value);
  if (url.hostname !== 'drive.google.com') return null;
  const fromPath = url.pathname.match(/^\/file\/(?:u\/\d+\/)?d\/([^/]+)/)?.[1];
  const fromQuery = url.pathname === '/open' || url.pathname === '/uc' ? url.searchParams.get('id') : null;
  const id = fromPath ?? fromQuery;
  return id && DRIVE_ID.test(id) ? id : null;
}

/** Embeddable preview URL (Drive files only), or `null` if the link can't be embedded. */
export function toEmbedPreviewUrl(value: string | null | undefined): string | null {
  const id = getDriveFileId(value);
  return id ? `https://drive.google.com/file/d/${id}/preview` : null;
}

/** URL that opens the file for reading in a new tab. */
export function toOpenUrl(value: string | null | undefined): string | null {
  const id = getDriveFileId(value);
  if (id) return `https://drive.google.com/file/d/${id}/view`;
  return isSafeExternalUrl(value) ? value : null;
}

/** URL that downloads the file directly (Drive) or the safe URL itself (other hosts). */
export function toDownloadUrl(value: string | null | undefined): string | null {
  const id = getDriveFileId(value);
  if (id) return `https://drive.google.com/uc?export=download&id=${id}`;
  return isSafeExternalUrl(value) ? value : null;
}

/* ---------------------------- e-mail ---------------------------- */

const EMAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[A-Za-z]{2,}$/;

export function isValidEmail(value: string | null | undefined): value is string {
  return typeof value === 'string' && EMAIL.test(value);
}

/** mailto: link with a pre-filled subject, or `null` for an invalid address. */
export function toMailto(email: string | null | undefined, subject: string): string | null {
  if (!isValidEmail(email)) return null;
  return `mailto:${email}?subject=${encodeURIComponent(subject)}`;
}
