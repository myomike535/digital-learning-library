import { useEffect, useId, useRef, useState } from 'react';
import { Check, Share2 } from 'lucide-react';
import { buttonClasses } from '../ui/buttonStyles';

interface ShareButtonProps {
  url: string;
  title: string;
  text?: string;
}

type ShareState = 'idle' | 'copied' | 'manual';

/**
 * 1. Native share sheet (touch devices) → 2. copy to clipboard → 3. show the link
 * in a selectable field so it can be copied by hand.
 */
export function ShareButton({ url, title, text }: ShareButtonProps) {
  const [state, setState] = useState<ShareState>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const fieldId = useId();

  useEffect(() => () => clearTimeout(timer.current), []);

  async function share() {
    const data: ShareData = { title, text, url };
    // Native share sheet on touch devices; on desktop a copied link is the friendlier result.
    const touchDevice = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
    if (touchDevice && typeof navigator.share === 'function' && (navigator.canShare?.(data) ?? true)) {
      try {
        await navigator.share(data);
        return;
      } catch (error) {
        if ((error as DOMException).name === 'AbortError') return; // user closed the sheet
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setState('copied');
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setState('idle'), 2500);
    } catch {
      setState('manual');
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <button type="button" onClick={share} className={buttonClasses('secondary', 'md')}>
        {state === 'copied' ? (
          <Check aria-hidden="true" className="size-4 text-emerald-600 dark:text-emerald-400" />
        ) : (
          <Share2 aria-hidden="true" className="size-4" />
        )}
        {state === 'copied' ? 'Link copied' : 'Share'}
      </button>
      <p role="status" className="sr-only">
        {state === 'copied' ? 'Link copied to clipboard' : ''}
      </p>
      {state === 'manual' && (
        <div className="flex flex-col gap-1">
          <label htmlFor={fieldId} className="text-xs font-semibold text-muted">
            Copy this link
          </label>
          <input
            id={fieldId}
            readOnly
            value={url}
            autoFocus
            onFocus={(e) => e.currentTarget.select()}
            className="h-10 w-full min-w-0 rounded-xl border border-line bg-surface-2 px-3 font-mono text-xs text-ink"
          />
        </div>
      )}
    </div>
  );
}
