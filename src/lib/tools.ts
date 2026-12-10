import rawTools from '../data/tools.json';
import type { ToolApp, ToolCategory } from '../types/tool';
import { formatIssue, validateTools } from './validate';

/** Browser apps from Utilities.Tool, served as static pages from public/apps/ (scripts/sync-tools.ts). */
const result = validateTools(rawTools);
if (import.meta.env.DEV) for (const error of result.errors) console.error(formatIssue(error));

export const tools: readonly ToolApp[] = Object.freeze(result.items);

export const TOOL_CATEGORY_INFO: ReadonlyArray<{ id: ToolCategory; label: string; labelMy: string }> = [
  { id: 'english', label: 'English learning', labelMy: 'အင်္ဂလိပ်စာ လေ့လာရန်' },
  { id: 'developer', label: 'Developer tools', labelMy: 'Developer များအတွက်' },
  { id: 'study', label: 'Study & creator', labelMy: 'လေ့လာခြင်းနှင့် ဖန်တီးခြင်း' },
  { id: 'dhamma', label: 'Dhamma', labelMy: 'ဓမ္မ' },
];

export function toolUrl(tool: Pick<ToolApp, 'file'>): string {
  return `/apps/${tool.file}`;
}

export function getToolsByCategory(category: ToolCategory, list: readonly ToolApp[] = tools): ToolApp[] {
  return list.filter((t) => t.category === category);
}

/** True when the text contains Myanmar script (to set lang="my"). */
export function isBurmese(text: string): boolean {
  return /[က-႟]/.test(text);
}
