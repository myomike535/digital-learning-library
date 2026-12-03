import { Link } from 'react-router';
import { site } from '../../config/site';
import { BrandMark } from '../brand/BrandMark';
import { FacebookIcon, TikTokIcon } from '../brand/SocialIcons';
import { Container } from '../ui/Container';
import { ExternalLink } from '../ui/ExternalLink';
import { FOOTER_ITEMS } from './navLinks';

const socialLinkClass =
  'inline-flex items-center gap-2 rounded-lg py-1 text-sm text-muted hover:text-ink';

export function Footer() {
  const year = new Date().getFullYear();
  const hasSocial = Boolean(site.social.tiktok || site.social.facebook);

  return (
    <footer className="mt-16 border-t border-line bg-surface/60">
      <Container className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr]">
        <div className="max-w-sm">
          <Link to="/" className="inline-flex items-center gap-2.5 rounded-xl">
            <BrandMark />
            <span className="text-lg font-extrabold tracking-tight text-ink">{site.name}</span>
          </Link>
          <p className="mt-3 font-semibold text-gradient">{site.tagline}</p>
          <p className="mt-2 text-sm text-muted">{site.description}</p>
          <p lang="my" className="mt-1 text-sm text-muted">
            {site.descriptionMy}
          </p>
        </div>

        <nav aria-label="Footer">
          <h2 className="text-sm font-bold text-ink">Explore</h2>
          <ul className="mt-3 space-y-1">
            {FOOTER_ITEMS.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="inline-block rounded-lg py-1 text-sm text-muted hover:text-ink">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {hasSocial && (
          <div>
            <h2 className="text-sm font-bold text-ink">Follow</h2>
            <ul className="mt-3 space-y-1">
              {site.social.tiktok && (
                <li>
                  <ExternalLink href={site.social.tiktok} className={socialLinkClass}>
                    <TikTokIcon className="size-4" />
                    TikTok <span className="sr-only">(opens in new tab)</span>
                  </ExternalLink>
                </li>
              )}
              {site.social.facebook && (
                <li>
                  <ExternalLink href={site.social.facebook} className={socialLinkClass}>
                    <FacebookIcon className="size-4" />
                    Facebook <span className="sr-only">(opens in new tab)</span>
                  </ExternalLink>
                </li>
              )}
            </ul>
          </div>
        )}
      </Container>
      <div className="border-t border-line">
        <Container className="py-5 text-xs text-muted">
          © {year} {site.name}. All rights reserved.
        </Container>
      </div>
    </footer>
  );
}
