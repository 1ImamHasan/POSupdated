import Button from '@/components/ui/Button';
import { ScanLine } from 'lucide-react';
import FormActions from '@/components/form/FormActions';
import FormCard from '@/components/form/FormCard';
import FormError from '@/components/form/FormError';
import FormGrid from '@/components/form/FormGrid';
import { lazy, Suspense, useState } from 'react';
const BarcodeScanner = lazy(() => import('@/components/ui/BarcodeScanner'));

export default function ProductForm({
  form,
  error,
  editingId,
  currentStock,
  currentPurchasePrice,
  submitting,
  onChange,
  onSubmit,
  onReset,
  onGenerateBarcode,
}) {
  const [showScanner, setShowScanner] = useState(false);

  function handleBarcodeScan(code) {
    onChange({ target: { name: 'barcode', value: code } });
    setShowScanner(false);
  }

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

      <FormCard
        title={editingId ? 'Update Product' : 'Add New Product'}
        onSubmit={onSubmit}
        footer={
          <FormActions
            submitting={submitting}
            editing={!!editingId}
            addLabel="Add Product"
            updateLabel="Update Product"
            onReset={onReset}
          />
        }
      >
        <FormError message={error} id="product-form-error" />

        <FormGrid>
          <div>
            <label htmlFor="product-name" className="mb-1 block text-sm font-medium text-gray-700">
              Product Name
            </label>
            <input
              id="product-name"
              type="text"
              name="name"
              value={form.name}
              onChange={onChange}
              placeholder="e.g. Rice"
              required
              className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label htmlFor="product-category" className="mb-1 block text-sm font-medium text-gray-700">
              Category
            </label>
            <input
              id="product-category"
              type="text"
              name="category"
              value={form.category}
              onChange={onChange}
              placeholder="e.g. Grocery"
              required
              className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label htmlFor="product-sale-price" className="mb-1 block text-sm font-medium text-gray-700">
              Sale Price
            </label>
            <input
              id="product-sale-price"
              type="number"
              inputMode="decimal"
              name="salePrice"
              value={form.salePrice}
              onChange={onChange}
              placeholder="e.g. 65"
              min="0"
              step="0.01"
              required
              className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label htmlFor="product-unit" className="mb-1 block text-sm font-medium text-gray-700">
              Unit
            </label>
            <input
              id="product-unit"
              type="text"
              name="unit"
              value={form.unit}
              onChange={onChange}
              placeholder="e.g. kg / pcs / litre"
              required
              className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>

          {editingId && (
            <div className="sm:col-span-2 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3">
              <p className="mb-1 text-xs font-semibold text-blue-700">
                Stock &amp; Purchase Price
              </p>
              <p className="text-sm text-gray-700">
                Current stock:{' '}
                <span className="font-semibold">
                  {currentStock ?? 0} {form.unit}
                </span>
                <span className="mx-2 text-gray-400">|</span>
                Avg. purchase price:{' '}
                <span className="font-semibold">
                  ৳ {currentPurchasePrice ?? 0}
                </span>
              </p>
              <p className="mt-1 text-[11px] text-gray-500">
                These update automatically from Purchases and Sales — go to New
                Purchase to add stock.
              </p>
            </div>
          )}

          <div className="sm:col-span-2">
            <label htmlFor="product-barcode" className="mb-1 block text-sm font-medium text-gray-700">
              Barcode
            </label>
            <div className="flex gap-2">
              <input
                id="product-barcode"
                type="text"
                name="barcode"
                value={form.barcode || ''}
                onChange={onChange}
                placeholder="Scan or type barcode"
                className="flex-1 min-w-0 rounded-xl border border-gray-300 px-3 py-3 outline-none focus:border-blue-500"
              />
              <Button
                type="button"
                onClick={onGenerateBarcode}
                title="Auto Generate Barcode"
                aria-label="Auto generate barcode"
                variant="secondary"
                size="lg"
              >
                Gen
              </Button>
              <Button
                type="button"
                onClick={() => setShowScanner(true)}
                title="Scan Barcode"
                aria-label="Scan barcode with camera"
                variant="primary"
                size="lg"
              >
                <ScanLine size={20} aria-hidden="true" />
              </Button>
            </div>
            {form.barcode && (
              <p className="mt-1 text-[11px] text-gray-400">
                Barcode: {form.barcode}
              </p>
            )}
          </div>
        </FormGrid>
      </FormCard>
    </>
  );
}
