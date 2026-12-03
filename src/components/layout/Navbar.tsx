import { useEffect, useId, useState } from 'react';
import { Link, NavLink } from 'react-router';
import { Menu, X } from 'lucide-react';
import { site } from '../../config/site';
import { cn } from '../../lib/cn';
import { BrandMark } from '../brand/BrandMark';
import { Container } from '../ui/Container';
import { NAV_ITEMS } from './navLinks';
import { SavedLink } from './SavedLink';
import { ThemeToggle } from './ThemeToggle';

const linkBase = 'rounded-lg px-3 py-2 text-sm font-medium motion-safe:transition-colors';
const linkIdle = 'text-muted hover:bg-surface-2 hover:text-ink';
const linkActive = 'bg-surface-2 text-ink';

export function Navbar() {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const close = () => setOpen(false);

  // Esc closes the mobile menu.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="glass sticky top-0 z-40 border-x-0 border-t-0">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link to="/" onClick={close} className="flex items-center gap-2.5 rounded-xl" aria-label={`${site.name} — home`}>
          <BrandMark />
          <span className="flex flex-col leading-tight">
            <span className="text-base font-extrabold tracking-tight text-ink">{site.name}</span>
            <span className="hidden text-[11px] font-medium tracking-wide text-muted sm:block">Digital Learning Library</span>
          </span>
        </Link>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                {item.anchor ? (
                  <Link to={item.to} className={cn(linkBase, linkIdle)}>
                    {item.label}
                  </Link>
                ) : (
                  <NavLink to={item.to} end={item.end} className={({ isActive }) => cn(linkBase, isActive ? linkActive : linkIdle)}>
                    {item.label}
                  </NavLink>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <SavedLink onNavigate={close} />
          <ThemeToggle />
          <button
            type="button"
            className="grid size-10 place-items-center rounded-xl border border-line bg-surface text-ink md:hidden"
            aria-expanded={open}
            aria-controls={menuId}
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
          </button>
        </div>
      </Container>

      {/* Mobile menu */}
      <nav id={menuId} aria-label="Main mobile" hidden={!open} className="border-t border-line md:hidden">
        <Container>
          <ul className="flex flex-col gap-1 py-3">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                {item.anchor ? (
                  <Link to={item.to} onClick={close} className={cn(linkBase, linkIdle, 'block py-3 text-base')}>
                    {item.label}
                  </Link>
                ) : (
                  <NavLink
                    to={item.to}
                    end={item.end}
                    onClick={close}
                    className={({ isActive }) => cn(linkBase, isActive ? linkActive : linkIdle, 'block py-3 text-base')}
                  >
                    {item.label}
                  </NavLink>
                )}
              </li>
            ))}
          </ul>
        </Container>
      </nav>
    </header>
  );
}
