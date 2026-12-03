import { useEffect, useId, useRef, type FormEvent } from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '../../lib/cn';

/** True when the user is typing somewhere, so global shortcuts must stay quiet. */
function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
}

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  /** Called on Enter / submit button. */
  onSubmit?: (value: string) => void;
  placeholder?: string;
  size?: 'md' | 'lg';
  /** Press "/" anywhere on the page to focus this field. Enable on one search bar per page. */
  shortcut?: boolean;
  className?: string;
}

export function SearchBar({
  value,
  onChange,
  onSubmit,
  placeholder = 'Search books, topics, tags…',
  size = 'md',
  shortcut = false,
  className,
}: SearchBarProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!shortcut) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || isTypingTarget(e.target)) return;
      e.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [shortcut]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSubmit?.(value.trim());
  }

  return (
    <form role="search" onSubmit={handleSubmit} className={cn('relative w-full', className)}>
      <label htmlFor={inputId} className="sr-only">
        Search the library
      </label>
      <Search
        aria-hidden="true"
        className={cn('pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted', size === 'lg' ? 'size-5' : 'size-4')}
      />
      <input
        ref={inputRef}
        id={inputId}
        aria-keyshortcuts={shortcut ? '/' : undefined}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && value) {
            e.preventDefault();
            onChange('');
          }
        }}
        placeholder={placeholder}
        autoComplete="off"
        enterKeyHint="search"
        className={cn(
          'w-full rounded-2xl border border-line bg-surface text-ink shadow-sm placeholder:text-muted/80',
          'focus:border-accent-blue focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue/40',
          '[&::-webkit-search-cancel-button]:hidden',
          size === 'lg' ? 'h-14 pr-28 pl-12 text-base' : 'h-11 pr-11 pl-11 text-sm',
        )}
      />
      {shortcut && size === 'md' && !value && (
        <kbd
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded-md border border-line bg-surface-2 px-1.5 font-mono text-xs text-muted sm:block"
        >
          /
        </kbd>
      )}
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className={cn(
            'absolute top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-ink',
            size === 'lg' ? 'right-24' : 'right-2',
          )}
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      )}
      {size === 'lg' && (
        <button
          type="submit"
          className="absolute top-1/2 right-2 h-10 -translate-y-1/2 rounded-xl bg-linear-to-r from-blue-600 to-violet-600 px-4 text-sm font-semibold text-white hover:from-blue-700 hover:to-violet-700"
        >
          Search
        </button>
      )}
    </form>
  );
}
