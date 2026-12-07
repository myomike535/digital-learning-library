import { Link } from 'react-router';
import { BookOpenText, Clock, Crown, Download, FileCode2, FileText, PlayCircle } from 'lucide-react';
import type { Book } from '../../types/book';
import { site, type SiteConfig } from '../../config/site';
import { getDownloadUrl, getPracticalZipUrl } from '../../lib/catalog';
import { getCoursesForBook } from '../../lib/courses';
import { isSafeExternalUrl, toOpenUrl } from '../../lib/links';
import { TikTokIcon } from '../brand/SocialIcons';
import { ExternalLink } from '../ui/ExternalLink';
import { buttonClasses } from '../ui/buttonStyles';
import { FavoriteButton } from './FavoriteButton';
import { InquiryActions } from './InquiryActions';
import { ShareButton } from './ShareButton';

interface BookActionsProps {
  book: Book;
  shareUrl: string;
  contact?: SiteConfig['contact'];
  followUrl?: string | null;
}

const newTab = <span className="sr-only">(opens in new tab)</span>;

/**
 * The action panel. Download buttons appear only for free, published books with a
 * valid URL; premium books get an inquiry instead — never a protected URL.
 */
export function BookActions({ book, shareUrl, contact, followUrl = site.social.tiktok }: BookActionsProps) {
  const downloadUrl = getDownloadUrl(book);
  const zipUrl = getPracticalZipUrl(book);
  const videoUrl = isSafeExternalUrl(book.videoUrl) ? book.videoUrl : null;
  const hasPreview = Boolean(toOpenUrl(book.previewUrl));
  const isPremium = book.accessType === 'premium';
  const comingSoon = book.status === 'coming-soon';
  const onlineCourse = getCoursesForBook(book.id)[0];

  return (
    <div className="flex flex-col gap-5 rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-6">
      {comingSoon ? (
        <div className="flex flex-col gap-3">
          <p className="flex items-center gap-2 font-semibold text-ink">
            <Clock aria-hidden="true" className="size-5 text-amber-600 dark:text-amber-300" />
            This book hasn’t been released yet.
          </p>
          {followUrl && (
            <ExternalLink href={followUrl} className={buttonClasses('secondary', 'md', 'self-start')}>
              <TikTokIcon className="size-4" />
              Follow for release updates {newTab}
            </ExternalLink>
          )}
        </div>
      ) : isPremium ? (
        <div className="flex flex-col gap-3">
          <p className="flex items-center gap-2 font-semibold text-ink">
            <Crown aria-hidden="true" className="size-5 text-accent-purple" />
            Premium handbook
          </p>
          <p className="text-sm text-muted">This book is part of the premium collection. Get in touch to ask about access.</p>
          <InquiryActions bookTitle={book.title} contact={contact} />
        </div>
      ) : downloadUrl || zipUrl ? (
        <div className="flex flex-wrap gap-3">
          {downloadUrl && (
            <ExternalLink href={downloadUrl} className={buttonClasses('primary', 'lg')}>
              <Download aria-hidden="true" className="size-5" />
              Download PDF {newTab}
            </ExternalLink>
          )}
          {zipUrl && (
            <ExternalLink href={zipUrl} className={buttonClasses(downloadUrl ? 'secondary' : 'primary', 'lg')}>
              <FileCode2 aria-hidden="true" className="size-5" />
              Source code (ZIP) {newTab}
            </ExternalLink>
          )}
        </div>
      ) : (
        <p className="text-sm text-muted">No download is available for this book yet.</p>
      )}

      {onlineCourse && (
        <Link
          to={`/courses/${onlineCourse.id}`}
          className="flex items-center gap-4 rounded-2xl border border-accent-blue/30 bg-accent-blue/5 p-4 hover:border-accent-blue/60 hover:bg-accent-blue/10"
        >
          <BookOpenText aria-hidden="true" className="size-8 shrink-0 text-accent-blue" />
          <span className="flex flex-col">
            <span className="font-semibold text-ink">Read the free online course</span>
            <span className="text-sm text-muted">
              {onlineCourse.title} · {onlineCourse.lessons.length} lessons with quizzes
            </span>
          </span>
        </Link>
      )}

      {(hasPreview || videoUrl) && (
        <div className="flex flex-wrap gap-3">
          {hasPreview && (
            <a href="#preview" className={buttonClasses('secondary', 'md')}>
              <FileText aria-hidden="true" className="size-4" />
              Preview
            </a>
          )}
          {videoUrl && (
            <ExternalLink href={videoUrl} className={buttonClasses('secondary', 'md')}>
              <PlayCircle aria-hidden="true" className="size-4" />
              Watch video {newTab}
            </ExternalLink>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-start gap-3 border-t border-line pt-5">
        <FavoriteButton book={book} variant="full" />
        <ShareButton url={shareUrl} title={book.title} text={`${book.title} — ${site.name}`} />
      </div>
    </div>
  );
}
