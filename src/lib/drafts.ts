/**
 * Draft courses are visible in `npm run dev`, tests, and Vercel *preview* deployments
 * (preview URLs ask for the owner's Vercel login) — never on production.
 * Shared by vite.config.ts and scripts/prerender.ts. Keep it dependency-free.
 */
export function shouldShowDrafts(env: Record<string, string | undefined>, isProductionBuild: boolean): boolean {
  if (env.SHOW_DRAFTS === '1') return true;
  if (env.VERCEL_ENV === 'preview') return true;
  return !isProductionBuild;
}
