import { RotateCcw } from 'lucide-react';
import Button from '@/components/ui/Button';
import FormError from '@/components/form/FormError';
import ReturnItemRow from './ReturnItemRow';
import { formatCurrency } from '@/utils/format';

export default function ReturnForm({
  sale, returnType, setReturnType,
  reason, setReason, quantities, updateQty,
  submitting, error, returnAmount, handleSubmit,
}) {
  if (!sale) return null;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormError message={error} />
      {sale.isReturned && (
        <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-700 font-medium">
          This sale has already been returned.
        </div>
      )}
      <div>
        <label className="mb-1.5 block text-xs font-medium text-gray-600">Return Type</label>
        <div className="flex gap-2">
          {['full', 'partial'].map(type => (
            <button key={type} type="button" onClick={() => setReturnType(type)}
              className={'flex-1 rounded-xl border py-2 text-sm font-semibold transition ' +
                (returnType === type ? 'border-red-400 bg-red-50 text-red-700' : 'border-gray-200 bg-gray-50 text-gray-500')}>
              {type === 'full' ? 'Full Return' : 'Partial Return'}
            </button>
          ))}
        </div>
      </div>
      <div className="space-y-2">
        <p className="text-xs font-medium text-gray-600">
          {returnType === 'full' ? 'All items will be returned:' : 'Enter return quantity:'}
        </p>
        {sale.items.map(item => (
          <ReturnItemRow key={item.product} item={item} returnType={returnType}
            quantity={quantities[item.product] || ''} onUpdateQty={updateQty} />
        ))}
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-gray-600">Reason (optional)</label>
        <textarea value={reason} onChange={e => setReason(e.target.value)}
          placeholder="Why is this being returned?" rows={2}
          className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none resize-none" />
      </div>
      {returnAmount > 0 && (
        <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-right">
          <span className="text-xs text-red-600 font-medium">Return Amount: </span>
          <span className="text-base font-bold text-red-700">{formatCurrency(returnAmount)}</span>
        </div>
      )}
      <Button type="submit" variant="danger" className="w-full"
        loading={submitting} disabled={submitting || sale.isReturned}>
        <RotateCcw size={15} />
        {submitting ? 'Processing...' : 'Process Return'}
      </Button>
    </form>
  );
}
