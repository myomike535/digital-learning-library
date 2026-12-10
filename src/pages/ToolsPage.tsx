import { useMemo, useState } from 'react';
import { ArrowUpRight, BookHeart, Code2, Languages, Palette, Search, ShieldCheck, X } from 'lucide-react';
import type { ToolApp, ToolCategory } from '../types/tool';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { getToolsByCategory, isBurmese, TOOL_CATEGORY_INFO, toolUrl, tools } from '../lib/tools';
import { Container } from '../components/ui/Container';

const CATEGORY_STYLE: Record<ToolCategory, { icon: typeof Code2; gradient: string }> = {
  english: { icon: Languages, gradient: 'from-sky-500 to-blue-600' },
  developer: { icon: Code2, gradient: 'from-violet-500 to-fuchsia-600' },
  study: { icon: Palette, gradient: 'from-cyan-500 to-teal-600' },
  dhamma: { icon: BookHeart, gradient: 'from-amber-500 to-orange-600' },
};

function matches(tool: ToolApp, q: string): boolean {
  const text = `${tool.title} ${tool.subtitle ?? ''}`.toLocaleLowerCase();
  return q
    .toLocaleLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => text.includes(word));
}

function ToolCard({ tool }: { tool: ToolApp }) {
  const { icon: Icon, gradient } = CATEGORY_STYLE[tool.category];
  return (
    <a
      href={toolUrl(tool)}
      className="group flex h-full items-start gap-4 rounded-2xl border border-line bg-surface p-4 shadow-sm hover:border-accent-blue/40 hover:shadow-lg hover:shadow-accent-purple/10 motion-safe:transition-[transform,box-shadow,border-color] motion-safe:duration-200 motion-safe:hover:-translate-y-0.5"
    >
      <span className={`grid size-11 shrink-0 place-items-center rounded-xl bg-linear-to-br ${gradient} text-white shadow-md`}>
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-semibold text-ink">{tool.title}</span>
        {tool.subtitle && (
          <span lang={isBurmese(tool.subtitle) ? 'my' : undefined} className="text-sm text-muted">
            {tool.subtitle}
          </span>
        )}
      </span>
      <ArrowUpRight
        aria-hidden="true"
        className="size-4 shrink-0 text-muted motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
      />
    </a>
  );
}

export default function ToolsPage() {
  useDocumentMeta('Free tools', 'Free browser tools for learning English, coding, studying and Dhamma — no sign-up, your data stays on your device.');
  const [q, setQ] = useState('');
  const visible = useMemo(() => tools.filter((t) => matches(t, q)), [q]);

  return (
    <Container className="py-10 sm:py-14">
      <header className="mb-8 max-w-2xl">
        <p className="mb-2 text-xs font-semibold tracking-[0.18em] text-accent-cyan uppercase">Free tools</p>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Tools</h1>
        <p className="mt-2 text-muted">
          {tools.length} free apps that run right in your browser — for English, coding, studying and Dhamma.
        </p>
        <p lang="my" className="mt-1 text-muted">
          Browser ထဲမှာ တိုက်ရိုက် သုံးနိုင်သော အခမဲ့ app များ — အကောင့် ဖွင့်စရာ မလိုပါ။
        </p>
        <p className="mt-4 flex items-start gap-2 rounded-2xl border border-line bg-surface px-4 py-3 text-sm text-muted">
          <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          Your work stays in this browser (local storage) — nothing is uploaded. Clearing browser data removes it.
        </p>
      </header>

      <div className="mb-8 flex flex-col gap-4">
        <div className="relative max-w-xl">
          <label htmlFor="tool-search" className="sr-only">
            Search tools
          </label>
          <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted" />
          <input
            id="tool-search"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && setQ('')}
            placeholder="Search tools…"
            className="h-12 w-full rounded-2xl border border-line bg-surface pr-11 pl-11 text-ink shadow-sm placeholder:text-muted focus-visible:border-accent-blue"
          />
          {q && (
            <button
              type="button"
              onClick={() => setQ('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-3 grid size-7 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-ink"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          )}
        </div>
        <nav aria-label="Tool categories" className="flex flex-wrap gap-2">
          {TOOL_CATEGORY_INFO.map((c) => (
            <a
              key={c.id}
              href={`#tools-${c.id}`}
              className="rounded-full border border-line bg-surface px-3 py-1.5 text-sm font-medium text-ink hover:border-accent-blue/40 hover:bg-surface-2"
            >
              {c.label} <span className="text-muted">({getToolsByCategory(c.id).length})</span>
            </a>
          ))}
        </nav>
        <p aria-live="polite" className="sr-only">
          {q ? `${visible.length} tools match` : ''}
        </p>
      </div>

      {visible.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line p-6 text-muted">No tools match “{q}”.</p>
      ) : (
        <div className="flex flex-col gap-12">
          {TOOL_CATEGORY_INFO.map((c) => {
            const list = getToolsByCategory(c.id, visible);
            if (list.length === 0) return null;
            return (
              <section key={c.id} id={`tools-${c.id}`} aria-labelledby={`tools-${c.id}-title`}>
                <h2 id={`tools-${c.id}-title`} className="text-2xl font-bold tracking-tight text-ink">
                  {c.label}
                </h2>
                <p lang="my" className="mb-4 text-sm text-muted">
                  {c.labelMy}
                </p>
                <ul role="list" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {list.map((tool) => (
                    <li key={tool.id} className="reveal">
                      <ToolCard tool={tool} />
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </Container>
  );
}
