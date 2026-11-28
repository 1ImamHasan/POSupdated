import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { formatCurrency } from '@/utils/currency';
import { getPricingPreview } from '@/features/products/api/productsApi';

const STATUS_STYLES = {
  HEALTHY: {
    bg: 'bg-emerald-50',
    ring: 'ring-emerald-200',
    text: 'text-emerald-700',
    label: 'Healthy Margin',
  },
  LOW_MARGIN: {
    bg: 'bg-amber-50',
    ring: 'ring-amber-200',
    text: 'text-amber-700',
    label: 'Low Margin',
  },
  LOSS: {
    bg: 'bg-rose-50',
    ring: 'ring-rose-200',
    text: 'text-rose-700',
    label: 'Loss Risk',
  },
  BREAK_EVEN: {
    bg: 'bg-blue-50',
    ring: 'ring-blue-200',
    text: 'text-blue-700',
    label: 'Break-even',
  },
};

export default function PricingAssistantDialog({
  isOpen,
  onClose,
  productId,
  productName,
  currentSalePrice,
  onApplyPrice,
}) {
  const [salePriceInput, setSalePriceInput] = useState('');
  const [preview, setPreview]               = useState(null);
  const [loading, setLoading]               = useState(false);
  const [error, setError]                   = useState('');

  useEffect(() => {
    if (isOpen) {
      setSalePriceInput(String(currentSalePrice ?? ''));
      setPreview(null);
      setError('');
    }
  }, [isOpen, currentSalePrice]);

  useEffect(() => {
    if (!isOpen || !productId) return;
    const price = Number(salePriceInput);
    if (Number.isNaN(price) || price < 0) {
      setPreview(null);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getPricingPreview(productId, price);
        setPreview(data);
      } catch (err) {
        setError(err.message || 'Failed to fetch pricing preview');
        setPreview(null);
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [isOpen, productId, salePriceInput]);

  function handleInputChange(e) {
    const val = e.target.value;
    setSalePriceInput(val);
    if (val === '' || Number(val) < 0) {
      setError('Sale price must be a non-negative number');
    } else {
      setError('');
    }
  }

  function handleApply() {
    const price = Number(salePriceInput);
    if (Number.isNaN(price) || price < 0) return;
    onApplyPrice(price);
    onClose();
  }

  if (!isOpen) return null;

  const style = preview ? STATUS_STYLES[preview.status] : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pricing-dialog-title"
      onKeyDown={e => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          onClose();
        }
      }}
      className="fixed inset-0 z-[9998] flex items-center justify-center bg-black/40 px-4"
    >
      <div className="w-full max-w-sm rounded-2xl border border-gray-100 bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h3 id="pricing-dialog-title" className="text-base font-semibold text-gray-900">
              Update Sale Price
            </h3>
            <p className="mt-0.5 text-xs text-gray-500">{productName}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close pricing assistant"
            className="rounded-lg p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 cursor-pointer"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="mb-3 flex items-center justify-between rounded-xl bg-gray-50 px-3 py-2 text-sm">
          <span className="text-gray-500">Latest Purchase Cost</span>
          <span className="font-semibold text-gray-800">
            {preview ? formatCurrency(preview.cost) : '—'}
          </span>
        </div>

        <label htmlFor="new-sale-price-input" className="mb-1 block text-sm font-medium text-gray-700">
          New Sale Price
        </label>
        <input
          id="new-sale-price-input"
          type="number"
          min="0"
          step="0.01"
          inputMode="decimal"
          value={salePriceInput}
          onChange={handleInputChange}
          autoFocus
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
        />
        {error && <p className="mt-1 text-xs text-red-500" role="alert">{error}</p>}

        <div className={`mt-3 rounded-xl p-3 ring-1 transition ${style ? `${style.bg} ${style.ring}` : 'bg-gray-50 ring-gray-100'}`}>
          {loading ? (
            <p className="text-xs text-gray-400">Calculating...</p>
          ) : preview ? (
            <>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Profit Amount</span>
                <span className="font-semibold text-gray-800">
                  {formatCurrency(preview.profitAmount)}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between text-sm">
                <span className="text-gray-600">Profit % (Markup)</span>
                <span className={`font-semibold ${style?.text}`}>
                  {preview.profitMarginPercent.toFixed(1)}%
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between text-sm">
                <span className="text-gray-600">Margin % of Sale</span>
                <span className={`font-semibold ${style?.text}`}>
                  {preview.marginPercent.toFixed(1)}%
                </span>
              </div>
              <div className="mt-2 text-center text-xs font-semibold">
                <span className={`inline-block rounded-full px-2 py-0.5 ${style?.bg} ${style?.text}`}>
                  {style?.label}
                </span>
              </div>
            </>
          ) : (
            <p className="text-center text-xs text-gray-400">Enter a price to see margin preview</p>
          )}
        </div>

        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-gray-300 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleApply}
            disabled={loading || Boolean(error) || salePriceInput === ''}
            className="flex-1 rounded-xl bg-blue-600 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
          >
            Apply Price
          </button>
        </div>
      </div>
    </div>
  );
}
