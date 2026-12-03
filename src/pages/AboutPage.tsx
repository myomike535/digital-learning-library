import { Link } from 'react-router';
import { Crown, Download, Eye, Search } from 'lucide-react';
import { site } from '../config/site';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { BrandMark } from '../components/brand/BrandMark';
import { FacebookIcon, TikTokIcon } from '../components/brand/SocialIcons';
import { OfferingsGrid } from '../components/home/AboutSection';
import { Container } from '../components/ui/Container';
import { ExternalLink } from '../components/ui/ExternalLink';
import { buttonClasses } from '../components/ui/buttonStyles';

const STEPS = [
  { icon: Search, title: 'Find a book', text: 'Search the library or follow a learning path.' },
  { icon: Eye, title: 'Preview', text: 'Read the preview online when one is available.' },
  { icon: Download, title: 'Download free books', text: 'Free books come with a PDF download and, when available, source code.' },
  { icon: Crown, title: 'Ask about premium', text: 'Premium books show contact options instead of a download.' },
];

export default function AboutPage() {
  useDocumentMeta('About', site.mission.en);
  return (
    <Container className="py-10 sm:py-14">
      <header className="mb-10 flex max-w-3xl flex-col gap-4">
        <BrandMark className="size-14" />
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-5xl">About {site.name}</h1>
        <p className="text-xl font-semibold text-gradient">{site.tagline}</p>
        <p className="text-lg text-ink">{site.mission.en}</p>
        <p lang="my" className="text-muted">
          {site.mission.my}
        </p>
      </header>

      <section aria-labelledby="offer-title" className="mb-14">
        <h2 id="offer-title" className="mb-5 text-2xl font-bold text-ink">
          What you’ll find
        </h2>
        <OfferingsGrid />
      </section>

      <section aria-labelledby="how-title" className="mb-14">
        <h2 id="how-title" className="mb-5 text-2xl font-bold text-ink">
          How it works
        </h2>
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="rounded-2xl border border-line bg-surface p-5">
              <div className="mb-3 flex items-center gap-2">
                <span className="grid size-7 place-items-center rounded-full bg-accent-blue/10 text-xs font-bold text-accent-blue">{i + 1}</span>
                <Icon aria-hidden="true" className="size-5 text-accent-purple" />
              </div>
              <h3 className="font-bold text-ink">{title}</h3>
              <p className="mt-1 text-sm text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="follow-title" className="rounded-3xl border border-line bg-surface p-6 sm:p-8">
        <h2 id="follow-title" className="text-2xl font-bold text-ink">
          Follow &amp; stay updated
        </h2>
        <p className="mt-1 text-muted">New releases and short lessons are announced on social media.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          {site.social.tiktok && (
            <ExternalLink href={site.social.tiktok} className={buttonClasses('primary', 'md')}>
              <TikTokIcon className="size-4" />
              TikTok <span className="sr-only">(opens in new tab)</span>
            </ExternalLink>
          )}
          {site.social.facebook && (
            <ExternalLink href={site.social.facebook} className={buttonClasses('secondary', 'md')}>
              <FacebookIcon className="size-4" />
              Facebook <span className="sr-only">(opens in new tab)</span>
            </ExternalLink>
          )}
          <Link to="/books" className={buttonClasses('secondary', 'md')}>
            Browse the library
          </Link>
        </div>
      </section>
    </Container>
  );
}
