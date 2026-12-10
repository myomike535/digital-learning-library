/**
 * Estimated reading time for a lesson written in Burmese with English technical terms.
 * Imported by Node (scripts/lesson-compiler.ts) — keep it dependency-free.
 *
 * Rates are deliberately unhurried: these are study texts, not news articles.
 */
export const READING_RATES = {
  /** English words per minute (technical text, often a second language). */
  latinWordsPerMinute: 180,
  /** Burmese syllables per minute. */
  burmeseSyllablesPerMinute: 250,
  /** Lines of code per minute (read, not typed). */
  codeLinesPerMinute: 12,
} as const;

const FENCE = /^(```|~~~)[^\n]*\n[\s\S]*?\n\1[ \t]*$/gm;

/**
 * Approximate Burmese syllables: a consonant or independent vowel starts a syllable unless it is
 * "killed" by asat (U+103A) or by a following virama (U+1039). The consonant stacked *under* the
 * virama starts the next syllable: "ကျွန်တော်" = 2, "သတ္တဝါ" = 3 (သတ်·တ·ဝါ).
 */
export function countBurmeseSyllables(text: string): number {
  let count = 0;
  const chars = [...text];
  for (let i = 0; i < chars.length; i++) {
    const cp = chars[i]!.codePointAt(0)!;
    const isBase = (cp >= 0x1000 && cp <= 0x1021) || (cp >= 0x1023 && cp <= 0x102a) || cp === 0x103f;
    if (!isBase) continue;
    const next = chars[i + 1]?.codePointAt(0);
    if (next === 0x103a || next === 0x1039) continue;
    count++;
  }
  return count;
}

export function countLatinWords(text: string): number {
  return text.match(/[A-Za-z0-9][A-Za-z0-9'’_.-]*/g)?.length ?? 0;
}

/**
 * Whole minutes, at least 1. Code is counted by line. Lessons are bilingual (English + Myanmar) and a
 * reader reads ONE of the two, so prose time is the longer of the two languages — not their sum.
 */
export function readingMinutes(markdown: string): number {
  let codeLines = 0;
  const prose = markdown.replace(FENCE, (block) => {
    codeLines += Math.max(0, block.split('\n').length - 2);
    return ' ';
  });
  const minutes =
    Math.max(
      countLatinWords(prose) / READING_RATES.latinWordsPerMinute,
      countBurmeseSyllables(prose) / READING_RATES.burmeseSyllablesPerMinute,
    ) +
    codeLines / READING_RATES.codeLinesPerMinute;
  return Math.max(1, Math.round(minutes));
}
