import { describe, expect, it } from 'vitest';
import {
  getDriveFileId,
  isSafeExternalUrl,
  isValidEmail,
  toDownloadUrl,
  toEmbedPreviewUrl,
  toMailto,
  toOpenUrl,
} from './links';

const ID = '1AbCdEfGhIjKlMnOpQrStUv';

describe('isSafeExternalUrl', () => {
  it('accepts https links on allowed hosts (and their subdomains)', () => {
    expect(isSafeExternalUrl(`https://drive.google.com/file/d/${ID}/view`)).toBe(true);
    expect(isSafeExternalUrl('https://www.youtube.com/watch?v=x')).toBe(true);
    expect(isSafeExternalUrl('https://www.tiktok.com/@myolearninglab')).toBe(true);
  });

  it('rejects http, other schemes, look-alike hosts and junk', () => {
    expect(isSafeExternalUrl('http://drive.google.com/x')).toBe(false);
    expect(isSafeExternalUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeExternalUrl('data:text/html,hi')).toBe(false);
    expect(isSafeExternalUrl('https://drive.google.com.evil.com/x')).toBe(false);
    expect(isSafeExternalUrl('https://evilgithub.com/x')).toBe(false);
    expect(isSafeExternalUrl('/relative/path')).toBe(false);
    expect(isSafeExternalUrl(null)).toBe(false);
    expect(isSafeExternalUrl('')).toBe(false);
  });
});

describe('Google Drive helpers', () => {
  it.each([
    `https://drive.google.com/file/d/${ID}/view?usp=sharing`,
    `https://drive.google.com/file/d/${ID}/view`,
    `https://drive.google.com/file/d/${ID}/preview`,
    `https://drive.google.com/file/u/0/d/${ID}/view`,
    `https://drive.google.com/open?id=${ID}`,
    `https://drive.google.com/uc?export=download&id=${ID}`,
  ])('extracts the file id from %s', (url) => {
    expect(getDriveFileId(url)).toBe(ID);
  });

  it('returns null for non-Drive or malformed links', () => {
    expect(getDriveFileId('https://docs.google.com/document/d/abc/edit')).toBeNull();
    expect(getDriveFileId('https://drive.google.com/drive/folders/xyz')).toBeNull();
    expect(getDriveFileId('https://drive.google.com/file/d/short/view')).toBeNull();
    expect(getDriveFileId(`http://drive.google.com/file/d/${ID}/view`)).toBeNull();
    expect(getDriveFileId('https://github.com/a/b')).toBeNull();
  });

  it('builds preview, open and download URLs for Drive files', () => {
    const share = `https://drive.google.com/file/d/${ID}/view?usp=sharing`;
    expect(toEmbedPreviewUrl(share)).toBe(`https://drive.google.com/file/d/${ID}/preview`);
    expect(toOpenUrl(share)).toBe(`https://drive.google.com/file/d/${ID}/view`);
    expect(toDownloadUrl(share)).toBe(`https://drive.google.com/uc?export=download&id=${ID}`);
  });

  it('passes other safe links through (no embed) and drops unsafe ones', () => {
    const zip = 'https://github.com/user/repo/archive/refs/heads/main.zip';
    expect(toEmbedPreviewUrl(zip)).toBeNull();
    expect(toOpenUrl(zip)).toBe(zip);
    expect(toDownloadUrl(zip)).toBe(zip);
    expect(toDownloadUrl('https://evil.example.com/a.pdf')).toBeNull();
    expect(toOpenUrl(null)).toBeNull();
  });
});

describe('e-mail', () => {
  it('validates addresses and builds a mailto with an encoded subject', () => {
    expect(isValidEmail('hello@example.com')).toBe(true);
    expect(isValidEmail('not-an-email')).toBe(false);
    expect(isValidEmail('a@b')).toBe(false);
    expect(toMailto('hello@example.com', 'Premium inquiry: API & SDK')).toBe(
      'mailto:hello@example.com?subject=Premium%20inquiry%3A%20API%20%26%20SDK',
    );
    expect(toMailto('bad', 'x')).toBeNull();
    expect(toMailto(null, 'x')).toBeNull();
  });
});
