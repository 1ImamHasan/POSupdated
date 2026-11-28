import { AlertCircle, Inbox } from 'lucide-react';
export function TableError({ message = 'Something went wrong.' }) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5">
      <AlertCircle size={15} className="shrink-0 text-red-500" />
      <span className="flex-1 text-xs text-red-700">{message}</span>
    </div>
  );
}

export function TableLoading({ rows = 5, cols = 4 }) {
  return (
    <div className="w-full space-y-2 animate-pulse">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="grid gap-3 rounded-xl border border-gray-100 bg-gray-50 px-4 py-3"
          style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
        >
          {Array.from({ length: cols }).map((_, j) => (
            <div
              key={j}
              className={`h-3 rounded-full bg-gray-200 ${j === 0 ? 'w-3/4' : j === cols - 1 ? 'w-1/2' : 'w-full'}`}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export function TableEmpty({ title = 'No Data Found', subtitle = '' }) {
  return (
    <div className="rounded-xl border border-dashed border-gray-200 px-4 py-12 text-center">
      <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-gray-100">
        <Inbox size={18} className="text-gray-400" />
      </div>
      <p className="text-sm font-semibold text-gray-600">{title}</p>
      {subtitle && <p className="mt-1 text-xs text-gray-400">{subtitle}</p>}
    </div>
  );
}
