import { Compass } from 'lucide-react';
import EmptyState from '../components/common/EmptyState';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function NotFoundPage() {
  useDocumentTitle('Page Not Found');

  return (
    <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
      <EmptyState
        icon={Compass}
        title="404 — Page not found"
        description="The page you requested does not exist or may have been relocated."
        actionLabel="Return Home"
        actionTo="/"
      />
    </div>
  );
}
