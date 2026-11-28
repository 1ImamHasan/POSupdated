import { Plus, ScanLine } from 'lucide-react';
import { lazy, Suspense, useEffect, useState } from 'react';
import { getSuppliers } from '@/features/suppliers/api/suppliersApi';
import FormError from '@/components/form/FormError';
import Button from '@/components/ui/Button';
import { formatCurrency } from '@/utils/format';
import PurchaseItemRow from './PurchaseItemRow';
import SupplierCombobox from './SupplierCombobox';
const BarcodeScanner = lazy(() => import('@/components/ui/BarcodeScanner'));

export default function PurchaseForm({
  suppliers: suppliersProp,
  supplier, supplierId, selectSupplier, typeSupplierName,
  notes, setNotes,
  purchasedAt, setPurchasedAt,
  items, addItem, removeItem, updateItem, handleBarcodeScan,
  submitting, error, totalAmount,
  handleSubmit, products,
}) {
  const [supplierOptions, setSupplierOptions] = useState(suppliersProp || []);
  const [showScanner, setShowScanner] = useState(false);

  function handleScan(code) {
    handleBarcodeScan(code);
    setShowScanner(false);
  }

  useEffect(() => {
    if (suppliersProp && suppliersProp.length > 0) return;
    getSuppliers(1, 100).then(res => setSupplierOptions(res.data || [])).catch(() => {});
  }, []);

  return (
    <>
      {showScanner && (
        <Suspense fallback={null}>
          <BarcodeScanner
            onScan={handleScan}
            onClose={() => setShowScanner(false)}
          />
        </Suspense>
      )}

    <form onSubmit={handleSubmit} className="space-y-4">
      <FormError message={error} />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">Supplier *</label>
          {supplierOptions.length > 0 ? (
            <SupplierCombobox
              suppliers={supplierOptions}
              selectedSupplierId={supplierId}
              onSelect={selectSupplier}
            />
          ) : (
            <input type="text" value={supplier} onChange={e => typeSupplierName(e.target.value)}
              placeholder="Supplier name"
              className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none" />
          )}
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">Purchase Date *</label>
          <input
            type="date"
            value={purchasedAt}
            onChange={e => setPurchasedAt(e.target.value)}
            className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-gray-600">Notes</label>
        <textarea
          value={notes}
          onChange={e => setNotes(e.target.value)}
          placeholder="Optional notes..."
          rows={2}
          className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none resize-none"
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-gray-600">Items</span>
          <div className="flex gap-1.5">
            <Button type="button" variant="secondary" size="xs" onClick={() => setShowScanner(true)}>
              <ScanLine size={13} /> Scan
            </Button>
            <Button type="button" variant="secondary" size="xs" onClick={addItem}>
              <Plus size={13} /> Add Item
            </Button>
          </div>
        </div>

        {items.map((item, index) => (
          <PurchaseItemRow
            key={index}
            index={index}
            item={item}
            products={products}
            onUpdate={updateItem}
            onRemove={removeItem}
            showRemove={items.length > 1}
          />
        ))}
      </div>

      {totalAmount > 0 && (
        <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-right">
          <span className="text-xs text-blue-600 font-medium">Total Purchase Amount: </span>
          <span className="text-base font-bold text-blue-700">{formatCurrency(totalAmount)}</span>
        </div>
      )}

      <Button
        type="submit"
        variant="primary"
        className="w-full"
        loading={submitting}
        disabled={submitting}
      >
        {submitting ? 'Saving...' : 'Record Purchase'}
      </Button>
    </form>
    </>
  );
}
