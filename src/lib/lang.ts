/** True when the text contains Myanmar script. */
export function isBurmese(text: string): boolean {
  return /[က-႟]/.test(text);
}

/** `lang` attribute for a line of bilingual content: "my" for Myanmar lines, otherwise inherit (English). */
export function langOf(text: string | null | undefined): 'my' | undefined {
  return text && isBurmese(text) ? 'my' : undefined;
}
