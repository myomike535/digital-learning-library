import { useState } from 'react';
import { ExternalLink as ExternalLinkIcon, FileText } from 'lucide-react';
import { toEmbedPreviewUrl, toOpenUrl } from '../../lib/links';
import { ExternalLink } from '../ui/ExternalLink';
import { buttonClasses } from '../ui/buttonStyles';

interface PdfPreviewProps {
  url: string | null;
  title: string;
}

/**
 * Click-to-load Google Drive preview. Loading on demand keeps the page fast and
 * avoids third-party requests until the reader asks for them. The "Open PDF" link
 * is always visible because browsers can silently block embedded Drive files.
 */
export function PdfPreview({ url, title }: PdfPreviewProps) {
  const [show, setShow] = useState(false);
  const embedUrl = toEmbedPreviewUrl(url);
  const openUrl = toOpenUrl(url);
  if (!openUrl) return null;

  return (
    <section id="preview" aria-labelledby="preview-title" className="scroll-mt-24">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 id="preview-title" className="text-xl font-bold text-ink sm:text-2xl">
          Preview
        </h2>
        <ExternalLink href={openUrl} className={buttonClasses('secondary', 'sm')}>
          <ExternalLinkIcon aria-hidden="true" className="size-4" />
          Open PDF <span className="sr-only">in a new tab</span>
        </ExternalLink>
      </div>

      {embedUrl ? (
        show ? (
          <iframe
            src={embedUrl}
            title={`PDF preview: ${title}`}
            loading="lazy"
            allow="fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
            className="h-[75vh] min-h-[28rem] w-full rounded-2xl border border-line bg-surface-2"
          />
        ) : (
          <div className="grid min-h-64 place-items-center rounded-2xl border border-dashed border-line bg-surface/60 p-8 text-center">
            <div>
              <FileText aria-hidden="true" className="mx-auto mb-3 size-10 text-accent-purple" />
              <p className="mb-4 text-sm text-muted">The preview loads from Google Drive.</p>
              <button type="button" onClick={() => setShow(true)} className={buttonClasses('primary', 'md')}>
                Load preview
              </button>
            </div>
          </div>
        )
      ) : (
        <p className="rounded-2xl border border-line bg-surface-2 p-5 text-sm text-muted">
          This file can’t be previewed here. Use <strong className="text-ink">Open PDF</strong> to read it in a new tab.
        </p>
      )}

      {embedUrl && (
        <p className="mt-3 text-sm text-muted">
          Preview blank or blocked? Some browsers block embedded Google Drive files —{' '}
          <ExternalLink href={openUrl} className="font-semibold text-accent-blue underline-offset-2 hover:underline">
            open the PDF in a new tab
          </ExternalLink>
          .
        </p>
      )}
    </section>
  );
}
