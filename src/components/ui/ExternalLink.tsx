import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { isSafeExternalUrl } from '../../lib/links';

interface ExternalLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'target' | 'rel'> {
  href: string | null | undefined;
  children: ReactNode;
}

/**
 * The only way to render an off-site link. Opens in a new tab with
 * `noopener noreferrer`; renders nothing if the URL is missing or not allow-listed.
 */
export function ExternalLink({ href, children, ...rest }: ExternalLinkProps) {
  if (!isSafeExternalUrl(href)) return null;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
      {children}
    </a>
  );
}
