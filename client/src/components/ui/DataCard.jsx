/**
 * Reusable mobile card wrapper
 * Usage:
 * <DataCard>
 *   <DataCardHeader title="Invoice #ABC123" subtitle="01 Jan 2026" badge="Paid" badgeTone="green" />
 *   <DataCardRow label="Total" value="৳ 500" />
 *   <DataCardActions>
 *     <button>Edit</button>
 *   </DataCardActions>
 * </DataCard>
 */

export function DataCard({ children, className = '' }) {
  return (
    <div
      className={`rounded-xl border border-gray-200 bg-white p-4 shadow-sm ${className}`}
    >
      {children}
    </div>
  );
}

export function DataCardHeader({ title, subtitle, badge, badgeTone = 'gray' }) {
  const toneMap = {
    green: 'bg-green-100 text-green-700',
    yellow: 'bg-yellow-100 text-yellow-700',
    red: 'bg-red-100 text-red-700',
    blue: 'bg-blue-100 text-blue-700',
    gray: 'bg-gray-100 text-gray-700',
    amber: 'bg-amber-100 text-amber-700',
  };

  return (
    <div className="flex items-start justify-between gap-2 border-b pb-2 mb-3">
      <div>
        <h4 className="font-semibold text-gray-800">{title}</h4>
        {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
      </div>
      {badge && (
        <span
          className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${toneMap[badgeTone] || toneMap.gray}`}
        >
          {badge}
        </span>
      )}
    </div>
  );
}

export function DataCardRow({ label, value, valueClassName = '' }) {
  return (
    <>
      <span className="text-gray-500 text-sm">{label}</span>
      <span className={`text-right font-medium text-sm ${valueClassName}`}>
        {value}
      </span>
    </>
  );
}

export function DataCardGrid({ children }) {
  return <div className="grid grid-cols-2 gap-y-2">{children}</div>;
}

export function DataCardActions({ children }) {
  return <div className="mt-3 flex gap-2">{children}</div>;
}
