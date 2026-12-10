/**
 * `npm run sync:tools` — copies the apps listed in src/data/tools.json from Utilities.Tool
 * into public/apps/, together with only the shared runtime files they use.
 *
 *   npm run sync:tools                       (source: D:/Software/Utilities.Tool)
 *   npm run sync:tools -- --from <folder>    (or TOOLS_SOURCE=<folder>)
 *
 * public/apps/ is GENERATED — edit the originals in Utilities.Tool, then run this again and commit.
 *
 * Changes made while copying (the public site is not the private suite):
 *  - Service worker / PWA install, cloud sync (GitHub Gist), the settings hub (AI keys, GitHub PAT),
 *    the AI prompt library and the Ctrl+K palette (searches private notes/passwords) are replaced by
 *    empty stubs. None of the published apps use them.
 *  - The side rail lists only the published apps, plus links back to the Learning Lab.
 *  - Links to the old dashboard (index.html) point to the Tools page (/tools); the PWA manifest link is removed.
 * Executed directly by Node (type stripping): explicit `.ts` imports, no enums.
 */
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, normalize, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { formatIssue, validateTools } from '../src/lib/validate.ts';
import type { ToolApp } from '../src/types/tool.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const fromArg = process.argv.indexOf('--from');
const source = fromArg > 0 ? process.argv[fromArg + 1]! : (process.env.TOOLS_SOURCE ?? 'D:/Software/Utilities.Tool');
const target = join(root, 'public', 'apps');

const fail = (message: string): never => {
  console.error(`✖ ${message}`);
  process.exit(1);
};

if (!existsSync(source)) fail(`Utilities.Tool folder not found: ${source} (use --from <folder>)`);

const { items: tools, errors } = validateTools(JSON.parse(readFileSync(join(root, 'src/data/tools.json'), 'utf8')));
if (errors.length) fail(`src/data/tools.json has errors:\n  ${errors.map(formatIssue).join('\n  ')}`);

/** Shared files replaced by stubs, with the globals other code may touch. */
const STUBS: Record<string, string> = {
  '_pwa.js': '',
  '_cloudsync.js': 'window.CloudSync = window.CloudSync || {};',
  '_settings.js': 'window.Settings = window.Settings || { open() {} };',
  '_prompts.js': 'window.PromptLib = window.PromptLib || {};',
  '_palette.js': '',
  // PIN lock: can only be switched on from the settings hub (stubbed above), and loads an extra background image.
  '_applock.js': 'window.AppLock = window.AppLock || { setup() {}, isSet: () => false };',
};
const DROP = new Set(['sw.js', 'manifest.json']);

const BANNER = '<!-- Copied from Utilities.Tool by scripts/sync-tools.ts — edit the original there, then run `npm run sync:tools`. -->';

/** Local files referenced from HTML/CSS (src, href, url()) — not links to other pages. */
function localRefs(text: string): string[] {
  const refs = new Set<string>();
  const patterns = [/\s(?:src|href)\s*=\s*["']([^"'#?]+)/g, /url\(\s*["']?([^"')#?]+)/g];
  for (const pattern of patterns) {
    for (const match of text.matchAll(pattern)) {
      const ref = match[1]!.trim();
      if (!ref || /^(?:[a-z]+:|\/\/|\/)/i.test(ref)) continue; // absolute URL, data:, root path
      if (ref.includes('${')) continue; // JavaScript template string, not a real file
      if (/\.html?$/i.test(ref)) continue; // page links are handled separately
      refs.add(ref);
    }
  }
  return [...refs];
}

const assets = new Set<string>();
const warnings: string[] = [];

function collect(file: string, fromDir: string) {
  const rel = normalize(join(fromDir, file)).replace(/\\/g, '/');
  if (rel.startsWith('..')) return warnings.push(`skipped reference outside the source folder: ${file}`);
  if (assets.has(rel) || DROP.has(rel)) return;
  const full = join(source, rel);
  if (!existsSync(full) || !statSync(full).isFile()) {
    // Old font formats listed as @font-face fallbacks: browsers load the .woff2 that is present.
    const hasWoff2 = /\.(?:woff|ttf|eot|svg)$/i.test(rel) && existsSync(join(source, rel.replace(/\.[a-z0-9]+$/i, '.woff2')));
    if (!hasWoff2) warnings.push(`missing file referenced: ${rel}`);
    return;
  }
  assets.add(rel);
  if (rel.endsWith('.css')) for (const ref of localRefs(readFileSync(full, 'utf8'))) collect(ref, dirname(rel));
}

const published = new Set(tools.map((t) => t.file));
const pages: Array<{ tool: ToolApp; html: string }> = [];

for (const tool of tools) {
  const path = join(source, tool.file);
  if (!existsSync(path)) fail(`${tool.file} is listed in tools.json but not found in ${source}`);
  let html = readFileSync(path, 'utf8');
  for (const ref of localRefs(html)) collect(ref, '.');

  for (const match of html.matchAll(/href\s*=\s*["']([A-Za-z0-9_-]+\.html)["']/g)) {
    const page = match[1]!;
    if (page !== 'index.html' && !published.has(page)) warnings.push(`${tool.file} links to ${page}, which is not published`);
  }
  html = html
    .replace(/href\s*=\s*(["'])index\.html\1/g, 'href="/tools"')
    .replace(/<link[^>]+rel\s*=\s*["']manifest["'][^>]*>\s*/gi, '')
    .replace(/^(\s*<!doctype html>)/i, `$1\n${BANNER}`);
  if (!html.includes(BANNER)) html = `${BANNER}\n${html}`;
  pages.push({ tool, html });
}

// Side rail: keep only published apps and add a way back to the Learning Lab.
const NAVRAIL = '_navrail.js';
const RAIL_ANCHOR = 'const TOOLS = GROUPS.flatMap(g => g.items);';
function patchNavrail(code: string): string {
  if (!code.includes(RAIL_ANCHOR)) fail(`${NAVRAIL} changed in Utilities.Tool — update the patch in scripts/sync-tools.ts (anchor not found)`);
  const keep = JSON.stringify([...published]);
  const patch = `// [Learning Lab] only the apps published on the website (scripts/sync-tools.ts).
  {
    const PUBLISHED = new Set(${keep});
    const kept = GROUPS.map(g => ({ ...g, items: g.items.filter(i => PUBLISHED.has(i.href)) })).filter(g => g.items.length);
    kept.unshift({ title: 'Learning Lab', items: [
      { href: '/tools', icon: 'dashboard', label: 'All tools', color: '#8b5cf6' },
      { href: '/', icon: 'book', label: 'Learning Lab', color: '#3b82f6' },
    ]});
    GROUPS.splice(0, GROUPS.length, ...kept);
  }
  ${RAIL_ANCHOR}`;

  // Mobile bottom bar: four fixed shortcuts (private apps in the suite) → Tools page + published apps.
  const bottomBar = /const bottomNavTools = \[[\s\S]*?\n\s*\];/;
  if (!bottomBar.test(code)) fail(`${NAVRAIL} changed in Utilities.Tool — "bottomNavTools" not found (update scripts/sync-tools.ts)`);
  const shortcuts = [
    { href: '/tools', icon: 'dashboard', label: 'Tools', color: '#a78bfa' },
    ...['VocabTrainer.html', 'SqlFormatter.html', 'dhammapada.html']
      .filter((file) => published.has(file))
      .map((file) => {
        const t = tools.find((x) => x.file === file)!;
        const icon = t.category === 'developer' ? 'braces' : t.category === 'dhamma' ? 'book' : 'study';
        return { href: file, icon, label: t.title.split(' ')[0], color: '#6366f1' };
      }),
  ];
  // Brand ("MyoMT Suite" → old dashboard) becomes a link to the Tools page.
  const BRAND = "brand.onclick = () => location.href = 'index.html';";
  if (!code.includes(BRAND)) fail(`${NAVRAIL} changed in Utilities.Tool — brand link not found (update scripts/sync-tools.ts)`);

  const patched = code
    .replace(RAIL_ANCHOR, patch)
    .replace(bottomBar, `const bottomNavTools = ${JSON.stringify(shortcuts)};`)
    .replace(BRAND, "brand.onclick = () => location.href = '/tools';")
    .replace('<span class="nr-brand-text">MyoMT Suite</span>', '<span class="nr-brand-text">Learning Lab Tools</span>');
  return patched;
}

// Write public/apps from scratch so removed apps disappear too.
rmSync(target, { recursive: true, force: true });
mkdirSync(target, { recursive: true });
for (const rel of [...assets].sort()) {
  const out = join(target, rel);
  mkdirSync(dirname(out), { recursive: true });
  if (rel in STUBS) {
    writeFileSync(out, `/* Disabled on the public Learning Lab site — see scripts/sync-tools.ts. */\n${STUBS[rel]}\n`);
  } else if (rel === NAVRAIL) {
    writeFileSync(out, patchNavrail(readFileSync(join(source, rel), 'utf8')));
  } else {
    cpSync(join(source, rel), out);
  }
}
for (const { tool, html } of pages) writeFileSync(join(target, tool.file), html);

let bytes = 0;
for (const rel of [...assets, ...pages.map((p) => p.tool.file)]) bytes += statSync(join(target, rel)).size;
for (const warning of warnings) console.warn(`⚠ ${warning}`);
console.log(
  `✔ Synced ${pages.length} apps + ${assets.size} shared files (${(bytes / 1024 / 1024).toFixed(1)} MB) from ${source} → ${relative(root, target)}`,
);
