import { Trash2 } from 'lucide-react';
import { formatCurrency } from '@/utils/format';
import { TableEmpty, TableError, TableLoading } from '@/components/ui/TableStates';
import useConfirm from '@/hooks/useConfirm';

export default function PurchaseHistoryTable({ purchases, loading, error, onDelete }) {
  const confirm = useConfirm();

  if (error)   return <TableError message={error} />;
  if (loading) return <TableLoading message="Loading purchases..." />;
  if (!purchases || purchases.length === 0)
    return <TableEmpty title="No purchases found" subtitle="Record your first purchase." />;

  async function handleDelete(id, supplier) {
    const ok = await confirm({
      title:   'Delete Purchase?',
      message: `Delete purchase from "${supplier}"? Stock will be restored.`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (ok) onDelete(id);
  }

  return (
    <div className="space-y-3">
      {purchases.map(p => (
        <div key={p._id} className="rounded-xl border border-gray-100 bg-white p-3 shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="text-sm font-semibold text-gray-800">{p.supplier}</h4>
              <p className="text-xs text-gray-400">
                {new Date(p.purchasedAt).toLocaleDateString('en-BD')} · {p.items.length} item(s)
              </p>
              {p.notes && <p className="mt-0.5 text-xs text-gray-500 italic">{p.notes}</p>}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-blue-700">{formatCurrency(p.totalAmount)}</span>
              <button
                onClick={() => handleDelete(p._id, p.supplier)}
                className="rounded-lg p-1.5 text-red-400 hover:bg-red-50 hover:text-red-600 transition"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>

          <div className="mt-2 space-y-1">
            {p.items.map((item, i) => (
              <div key={i} className="flex justify-between text-xs text-gray-600">
                <span>{item.productName}</span>
                <span>{item.quantity} x {formatCurrency(item.purchasePrice)} = {formatCurrency(item.lineTotal)}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
