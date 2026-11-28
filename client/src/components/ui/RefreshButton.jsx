import { RefreshCcw } from 'lucide-react';

export default function RefreshButton({
  onClick,
  loading = false,
  label = 'Refresh',
  loadingLabel = 'Refreshing...',
  className = '',
}) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className={`inline-flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
    >
      <RefreshCcw
        className={`h-4 w-4 ${loading ? 'animate-spin text-blue-600' : ''}`}
      />
      {loading ? loadingLabel : label}
    </button>
  );
}
