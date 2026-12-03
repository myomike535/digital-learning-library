import { Link } from 'react-router';
import { Clock, PlayCircle } from 'lucide-react';
import type { Course } from '../../types/book';
import { books } from '../../lib/catalog';
import { plural } from '../../lib/format';
import { isSafeExternalUrl } from '../../lib/links';
import { FacebookIcon, TikTokIcon } from '../brand/SocialIcons';
import { Badge } from '../ui/Badge';
import { ExternalLink } from '../ui/ExternalLink';
import { buttonClasses } from '../ui/buttonStyles';

const PLATFORM_LABEL: Record<Course['platform'], string> = { tiktok: 'TikTok', youtube: 'YouTube', facebook: 'Facebook' };

function PlatformIcon({ platform, className }: { platform: Course['platform']; className?: string }) {
  if (platform === 'tiktok') return <TikTokIcon className={className} />;
  if (platform === 'facebook') return <FacebookIcon className={className} />;
  return <PlayCircle aria-hidden="true" className={className} />;
}

export function CourseCard({ course }: { course: Course }) {
  const url = course.status === 'published' && isSafeExternalUrl(course.url) ? course.url : null;
  const related = course.relatedBookIds.map((id) => books.find((b) => b.id === id)).filter((b) => b !== undefined);
  const platform = PLATFORM_LABEL[course.platform];

  return (
    <article className="flex h-full flex-col rounded-3xl border border-line bg-surface p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted">
          <PlatformIcon platform={course.platform} className="size-4" />
          {platform}
        </span>
        {course.status === 'coming-soon' ? (
          <Badge tone="amber">
            <Clock aria-hidden="true" className="size-3" />
            Coming Soon
          </Badge>
        ) : (
          course.episodeCount !== null && <Badge>{plural(course.episodeCount, 'video')}</Badge>
        )}
      </div>
      <h3 className="mt-3 text-lg font-bold text-ink">{course.title}</h3>
      {course.description.en && <p className="mt-1 text-sm text-muted">{course.description.en}</p>}
      {course.description.my && (
        <p lang="my" className="mt-1 text-sm text-muted">
          {course.description.my}
        </p>
      )}
      {related.length > 0 && (
        <p className="mt-3 text-xs text-muted">
          Companion book:{' '}
          {related.map((b, i) => (
            <span key={b.id}>
              {i > 0 && ', '}
              <Link to={`/books/${b.slug}`} className="font-semibold text-accent-blue hover:underline">
                {b.title}
              </Link>
            </span>
          ))}
        </p>
      )}
      {url && (
        <ExternalLink href={url} className={buttonClasses('primary', 'md', 'mt-5 self-start')}>
          <PlayCircle aria-hidden="true" className="size-4" />
          Watch on {platform} <span className="sr-only">(opens in new tab)</span>
        </ExternalLink>
      )}
    </article>
  );
}
