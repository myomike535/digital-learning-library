import { Link } from 'react-router';
import { Library } from 'lucide-react';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { Container } from '../components/ui/Container';
import { buttonClasses } from '../components/ui/buttonStyles';

export default function NotFoundPage({ title = 'Page not found' }: { title?: string }) {
  useDocumentMeta(title, null, { noindex: true });
  return (
    <Container className="grid min-h-[60vh] place-items-center py-16 text-center">
      <div>
        <p className="text-6xl font-extrabold text-gradient">404</p>
        <h1 className="mt-4 text-2xl font-bold text-ink">{title}</h1>
        <p className="mt-2 text-muted">The page you’re looking for doesn’t exist or has moved.</p>
        <Link to="/books" className={buttonClasses('primary', 'md', 'mt-8')}>
          <Library aria-hidden="true" className="size-4" />
          Go to the library
        </Link>
      </div>
    </Container>
  );
}
