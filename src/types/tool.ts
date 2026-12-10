/** Free browser apps copied from Utilities.Tool into public/apps/ (see scripts/sync-tools.ts). */
export type ToolCategory = 'english' | 'developer' | 'study' | 'dhamma';

export interface ToolApp {
  /** Kebab-case id. */
  id: string;
  /** File name in Utilities.Tool and in public/apps/, e.g. "SqlFormatter.html". */
  file: string;
  /** Name as the app itself uses it. */
  title: string;
  /** Second name / tagline from the app's own title (often Burmese), or null. */
  subtitle: string | null;
  category: ToolCategory;
}
