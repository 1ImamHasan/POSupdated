import { input } from '@/services/theme';
import ProductCombobox from './ProductCombobox';
import { ScanLine } from 'lucide-react';
import { lazy, Suspense, useState, useEffect } from 'react';
const BarcodeScanner = lazy(() => import('@/components/ui/BarcodeScanner'));
import ErrorAlert from '@/components/ui/ErrorAlert';

export default function ProductSelector({
  products,
  selectedProductId,
  setSelectedProductId,
  error,
  onRetry,
  quantity,
  setQuantity,
  selectedProduct,
  currentLineTotal,
  getAvailableStock,
  handleAddToCart,
  handleClearCart,
  cartItems,
  isLoading,
}) {
  const [showScanner, setShowScanner] = useState(false);
  const [scanError, setScanError] = useState('');

  // selectedProductId পরিবর্তন হলে scanError clear করো — render-time adjustment
  const [prevSelectedProductId, setPrevSelectedProductId] =
    useState(selectedProductId);
  if (selectedProductId !== prevSelectedProductId) {
    setPrevSelectedProductId(selectedProductId);
    if (selectedProductId && scanError) setScanError('');
  }
  useEffect(() => {
    if (!scanError) return;
    const t = setTimeout(() => setScanError(''), 3000);
    return () => clearTimeout(t);
  }, [scanError]);

  const isOutOfStock =
    selectedProduct && Number(selectedProduct.stock || 0) <= 0;

  function handleBarcodeScan(code) {
    setShowScanner(false);
    const found = products.find(p => p.barcode === code);
    if (found) {
      setSelectedProductId(found._id);
      setScanError('');
    } else setScanError(`No product found: ${code}`);
  }

  const inputClass = input;

  return (
    <>
      {showScanner && (
        <Suspense fallback={null}>
          <BarcodeScanner
            onScan={handleBarcodeScan}
            onClose={() => setShowScanner(false)}
          />
        </Suspense>
      )}

      <div className="space-y-2">
        <ErrorAlert message={error} onRetry={onRetry} />

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_100px_110px_110px]">
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600">
              Product
            </label>
            <div className="flex gap-2">
              <div className="flex-1">
                <ProductCombobox
                  products={products}
                  selectedProductId={selectedProductId}
                  setSelectedProductId={setSelectedProductId}
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  setScanError('');
                  setShowScanner(true);
                }}
                className="shrink-0 flex items-center justify-center h-[38px] w-[38px] rounded-xl bg-blue-600 text-white transition hover:bg-blue-700 active:scale-[0.98]"
                title="Scan Barcode"
              >
                <ScanLine size={20} />
              </button>
            </div>
            {scanError && (
              <p className="mt-1 text-xs text-red-600">{scanError}</p>
            )}
            {selectedProduct && !scanError && (
              <span
                className={`mt-1 inline-flex rounded-xl px-2 py-0.5 text-[10px] font-medium ${
                  Number(selectedProduct.stock || 0) <= 0
                    ? 'bg-red-100 text-red-700'
                    : Number(selectedProduct.stock || 0) <= 5
                      ? 'bg-yellow-100 text-yellow-700'
                      : 'bg-green-100 text-green-700'
                }`}
              >
                {Number(selectedProduct.stock || 0) <= 0
                  ? 'Out of stock'
                  : `Available: ${getAvailableStock(selectedProduct._id)} ${selectedProduct.unit || ''}`}
              </span>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600">
              Qty
            </label>
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={e => setQuantity(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddToCart();
                }
              }}
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600">
              Unit Price
            </label>
            <input
              readOnly
              value={
                selectedProduct
                  ? `৳ ${Number(selectedProduct.salePrice || 0)}`
                  : ''
              }
              className={inputClass + ' bg-gray-50 text-gray-600'}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600">
              Line Total
            </label>
            <input
              readOnly
              value={currentLineTotal ? `৳ ${currentLineTotal}` : ''}
              className={inputClass + ' bg-gray-50 font-semibold text-gray-700'}
            />
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isLoading || isOutOfStock}
            className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            + Add to Cart
          </button>
          <button
            type="button"
            onClick={handleClearCart}
            disabled={cartItems.length === 0}
            className="rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            Clear Cart
          </button>
        </div>
      </div>
    </>
  );
}
