import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { useNavigate } from 'react-router';
import { isPlainLeftClick } from '../../lib/motion';

interface LessonContentProps {
  /** Trusted HTML from the build-time lesson compiler (repo Markdown only; raw HTML is escaped). */
  html: string;
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/**
 * Renders a compiled lesson. One delegated click handler gives every code block a working
 * Copy button and keeps internal links inside the single-page app.
 */
export function LessonContent({ html }: LessonContentProps) {
  const navigate = useNavigate();
  const [announcement, setAnnouncement] = useState('');
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((t) => window.clearTimeout(t));
  }, []);

  async function handleClick(e: MouseEvent<HTMLDivElement>) {
    const target = e.target as Element;

    const link = target.closest<HTMLAnchorElement>('a[data-internal]');
    if (link && isPlainLeftClick(e)) {
      e.preventDefault();
      navigate(link.getAttribute('href') ?? '/');
      return;
    }

    const button = target.closest<HTMLButtonElement>('[data-copy-code]');
    if (!button) return;
    const pre = button.closest('figure')?.querySelector('pre');
    if (!pre) return;
    const ok = await copyText(pre.textContent ?? '');
    if (!ok) {
      // Clipboard blocked (old browser / permissions): select the code so Ctrl+C works.
      window.getSelection()?.selectAllChildren(pre);
    }
    button.textContent = ok ? 'Copied ✓' : 'Selected';
    button.dataset.state = ok ? 'copied' : 'selected';
    setAnnouncement(ok ? 'Code copied to clipboard' : 'Code selected — press Ctrl+C to copy');
    timers.current.push(
      window.setTimeout(() => {
        button.textContent = 'Copy';
        delete button.dataset.state;
        setAnnouncement('');
      }, 2000),
    );
  }

  return (
    <>
      {/* Click handling is delegated; every control inside is a real <button>/<a> with keyboard support. */}
      {/* Bilingual: English by default; Myanmar blocks carry lang="my" from the compiler. */}
      <div lang="en" className="lesson-prose" onClick={handleClick} dangerouslySetInnerHTML={{ __html: html }} />
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </>
  );
}
