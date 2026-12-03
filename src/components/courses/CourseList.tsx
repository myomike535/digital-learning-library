import type { Course } from '../../types/book';
import { site } from '../../config/site';
import { TikTokIcon } from '../brand/SocialIcons';
import { ExternalLink } from '../ui/ExternalLink';
import { CourseCard } from './CourseCard';

interface CourseListProps {
  courses: readonly Course[];
  limit?: number;
  tiktokUrl?: string | null;
}

/** Course cards plus a "follow on TikTok" panel. With no courses yet, only the panel shows. */
export function CourseList({ courses, limit, tiktokUrl = site.social.tiktok }: CourseListProps) {
  const visible = limit ? courses.slice(0, limit) : courses;

  return (
    <div className="flex flex-col gap-6">
      {visible.length > 0 && (
        <ul role="list" className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((course) => (
            <li key={course.id}>
              <CourseCard course={course} />
            </li>
          ))}
        </ul>
      )}

      {tiktokUrl && (
        <div className="relative overflow-hidden rounded-3xl border border-line bg-brand-navy p-6 text-white sm:p-8">
          <div aria-hidden="true" className="pointer-events-none absolute -top-16 -right-16 size-64 rounded-full bg-brand-purple/30 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 left-10 size-56 rounded-full bg-brand-cyan/20 blur-3xl" />
          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-xl">
              <p className="flex items-center gap-2 text-lg font-bold">
                <TikTokIcon className="size-5" />
                Short IT lessons on TikTok
              </p>
              <p className="mt-1 text-sm text-white/80">
                {visible.length > 0
                  ? 'Follow @myolearninglab for new short videos.'
                  : 'The course list is coming soon. Meanwhile, follow @myolearninglab for short videos.'}
              </p>
            </div>
            <ExternalLink
              href={tiktokUrl}
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-white px-5 text-sm font-semibold text-brand-navy hover:bg-white/90 sm:self-auto"
            >
              <TikTokIcon className="size-4" />
              Follow on TikTok <span className="sr-only">(opens in new tab)</span>
            </ExternalLink>
          </div>
        </div>
      )}

      {visible.length === 0 && !tiktokUrl && (
        <p className="rounded-2xl border border-dashed border-line p-6 text-center text-sm text-muted">Video courses are coming soon.</p>
      )}
    </div>
  );
}
