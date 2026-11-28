import Button from '@/components/ui/Button';
import { Link } from 'react-router-dom';
import usePageTitle from '@/hooks/usePageTitle';

export default function PageHeader({
  title,
  subtitle = '',
  actionText = '',
  actionTo = '',
  onActionClick,
  rightNode = null,
}) {
  // ISS-076: Synchronize document title with route
  usePageTitle(title);

  const showLinkAction = actionText && actionTo;
  const showButtonAction = actionText && !actionTo && onActionClick;

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        {/* ISS-076: Page title is the primary h1 landmark for the document */}
        <h1 className="text-xl font-bold text-gray-800 sm:text-2xl">{title}</h1>

        {subtitle ? (
          <p className="mt-1 text-sm text-gray-600 sm:text-base">{subtitle}</p>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {rightNode}

        {showLinkAction ? (
          <Link
            to={actionTo}
            className="inline-flex items-center justify-center rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition active:scale-[0.98] hover:bg-gray-50"
          >
            {actionText}
          </Link>
        ) : null}

        {showButtonAction ? (
          <Button type="button" onClick={onActionClick} variant="secondary">
            {actionText}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
