import { AlertCircle } from 'lucide-react';
export default function ErrorAlert({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5">
      <AlertCircle size={15} className="mt-0.5 shrink-0 text-red-500" />
      <span className="flex-1 text-xs leading-relaxed text-red-700">
        {message}
      </span>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="shrink-0 rounded-md border border-red-200 bg-white px-2.5 py-1 text-xs font-medium text-red-600 transition hover:bg-red-50"
        >
          Retry
        </button>
      )}
    </div>
  );
}
