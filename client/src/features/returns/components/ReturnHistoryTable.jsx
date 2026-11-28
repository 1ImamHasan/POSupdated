import { formatCurrency } from '@/utils/format';
import { TableEmpty, TableError, TableLoading } from '@/components/ui/TableStates';

export default function ReturnHistoryTable({ returns, loading, error }) {
  if (error)   return <TableError message={error} />;
  if (loading) return <TableLoading message="Loading returns..." />;
  if (!returns || returns.length === 0)
    return <TableEmpty title="No returns found" subtitle="No sale returns yet." />;

  return (
    <div className="space-y-3">
      {returns.map(r => (
        <div key={r._id} className="rounded-xl border border-gray-100 bg-white p-3 shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className={'rounded-full px-2 py-0.5 text-[10px] font-semibold ' +
                  (r.returnType === 'full' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700')}>
                  {r.returnType === 'full' ? 'Full' : 'Partial'}
                </span>
                <p className="text-xs text-gray-400">{new Date(r.createdAt).toLocaleDateString('en-BD')}</p>
              </div>
              {r.reason && <p className="mt-0.5 text-xs text-gray-500 italic">{r.reason}</p>}
            </div>
            <span className="text-sm font-bold text-red-700">-{formatCurrency(r.returnAmount)}</span>
          </div>
          <div className="mt-2 space-y-1">
            {r.items.map((item, i) => (
              <div key={i} className="flex justify-between text-xs text-gray-600">
                <span>{item.productName}</span>
                <span>{item.quantity} x {formatCurrency(item.unitPrice)}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
