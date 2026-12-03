import { BookOpen, FileCode2, PlayCircle, Route } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { site } from '../../config/site';
import { Section } from '../ui/Section';

/** What the library offers — features only, no numbers we can't back up. */
const OFFERINGS: ReadonlyArray<{ icon: LucideIcon; title: string; text: string }> = [
  { icon: BookOpen, title: 'IT handbooks', text: 'Free and premium handbooks, organised by topic and volume.' },
  { icon: FileCode2, title: 'Practical source code', text: 'Download the companion code where a book provides it.' },
  { icon: PlayCircle, title: 'Short video courses', text: 'Quick lessons to watch alongside the books.' },
  { icon: Route, title: 'Learning paths', text: 'Suggested reading orders from foundations to advanced topics.' },
];

export function OfferingsGrid() {
  return (
    <ul role="list" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {OFFERINGS.map(({ icon: Icon, title, text }) => (
        <li key={title} className="rounded-2xl border border-line bg-surface p-5">
          <Icon aria-hidden="true" className="mb-3 size-6 text-accent-cyan" />
          <h3 className="font-bold text-ink">{title}</h3>
          <p className="mt-1 text-sm text-muted">{text}</p>
        </li>
      ))}
    </ul>
  );
}

export function AboutSection() {
  return (
    <Section id="about" eyebrow="About" title={`About ${site.name}`} action={{ to: '/about', label: 'Read more' }}>
      <div className="mb-8 max-w-3xl space-y-3">
        <p className="text-lg text-ink">{site.mission.en}</p>
        <p lang="my" className="text-muted">
          {site.mission.my}
        </p>
      </div>
      <OfferingsGrid />
    </Section>
  );
}
