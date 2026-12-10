import { describe, expect, it } from 'vitest';
import { countBurmeseSyllables, countLatinWords, READING_RATES, readingMinutes } from './readingTime';
import { shouldShowDrafts } from './drafts';

describe('countBurmeseSyllables', () => {
  it('counts syllables, not code points', () => {
    expect(countBurmeseSyllables('မြန်မာ')).toBe(2); // မြန် + မာ
    expect(countBurmeseSyllables('ကျွန်တော်')).toBe(2);
    expect(countBurmeseSyllables('သတ္တဝါ')).toBe(3); // သတ်·တ·ဝါ — the stacked consonant opens a syllable
    expect(countBurmeseSyllables('အင်္ဂလိပ်')).toBe(3); // kinzi: အင်·ဂ·လိပ်
    expect(countBurmeseSyllables('SQL Server')).toBe(0);
  });
});

describe('countLatinWords', () => {
  it('counts English words and identifiers', () => {
    expect(countLatinWords('SELECT CustomerName FROM dbo.LabCustomers')).toBe(4);
    expect(countLatinWords('မြန်မာ only')).toBe(1);
  });
});

describe('readingMinutes', () => {
  it('is at least one minute', () => {
    expect(readingMinutes('')).toBe(1);
  });

  it('counts prose by words and code by lines', () => {
    const prose = 'word '.repeat(READING_RATES.latinWordsPerMinute * 3);
    expect(readingMinutes(prose)).toBe(3);
    const code = '```sql\n' + 'SELECT 1;\n'.repeat(READING_RATES.codeLinesPerMinute * 2) + '```\n';
    expect(readingMinutes(code)).toBe(2); // code words are not double-counted as prose
  });

  it('adds Burmese syllables', () => {
    expect(readingMinutes('မာ'.repeat(READING_RATES.burmeseSyllablesPerMinute * 4))).toBe(4);
  });
});

describe('shouldShowDrafts', () => {
  it('shows drafts in dev/test and Vercel preview, never in a production build', () => {
    expect(shouldShowDrafts({}, false)).toBe(true);
    expect(shouldShowDrafts({}, true)).toBe(false);
    expect(shouldShowDrafts({ VERCEL_ENV: 'production' }, true)).toBe(false);
    expect(shouldShowDrafts({ VERCEL_ENV: 'preview' }, true)).toBe(true);
    expect(shouldShowDrafts({ SHOW_DRAFTS: '1' }, true)).toBe(true);
  });
});

describe('readingMinutes for bilingual lessons', () => {
  it('counts the longer language, not both', () => {
    const english = 'word '.repeat(READING_RATES.latinWordsPerMinute * 2); // 2 min
    const myanmar = 'မာ'.repeat(READING_RATES.burmeseSyllablesPerMinute * 3); // 3 min
    expect(readingMinutes(`${english}\n\n${myanmar}`)).toBe(3);
  });
});
