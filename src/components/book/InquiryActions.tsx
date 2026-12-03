import { Mail, Send } from 'lucide-react';
import { site, type SiteConfig } from '../../config/site';
import { isSafeExternalUrl, toMailto } from '../../lib/links';
import { FacebookIcon } from '../brand/SocialIcons';
import { ExternalLink } from '../ui/ExternalLink';
import { buttonClasses } from '../ui/buttonStyles';

interface InquiryActionsProps {
  bookTitle: string;
  contact?: SiteConfig['contact'];
}

/** Contact buttons for premium books. Only configured, valid channels are shown. */
export function InquiryActions({ bookTitle, contact = site.contact }: InquiryActionsProps) {
  const mailto = toMailto(contact.email, `Premium inquiry: ${bookTitle}`);
  const facebook = isSafeExternalUrl(contact.facebook) ? contact.facebook : null;
  const telegram = isSafeExternalUrl(contact.telegram) ? contact.telegram : null;

  if (!mailto && !facebook && !telegram) {
    return <p className="text-sm text-muted">Contact details for premium books will be added soon.</p>;
  }

  return (
    <div className="flex flex-wrap gap-3">
      {mailto && (
        <a href={mailto} className={buttonClasses('primary', 'lg')}>
          <Mail aria-hidden="true" className="size-5" />
          Ask about this book
        </a>
      )}
      {facebook && (
        <ExternalLink href={facebook} className={buttonClasses(mailto ? 'secondary' : 'primary', 'lg')}>
          <FacebookIcon className="size-5" />
          Message on Facebook <span className="sr-only">(opens in new tab)</span>
        </ExternalLink>
      )}
      {telegram && (
        <ExternalLink href={telegram} className={buttonClasses(mailto || facebook ? 'secondary' : 'primary', 'lg')}>
          <Send aria-hidden="true" className="size-5" />
          Message on Telegram <span className="sr-only">(opens in new tab)</span>
        </ExternalLink>
      )}
    </div>
  );
}
