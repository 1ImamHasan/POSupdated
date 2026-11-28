import { useEffect } from 'react';
import { X, Tag } from 'lucide-react';
import { input } from '@/services/theme';
import FormError from '@/components/form/FormError';
import EditItemRow from './EditItemRow';

export default function SalesEditModal({
  editingSale, closeEditModal, error,
  handleUpdateSale, handleAddEditItem,
  editForm, products, handleEditItemChange,
  handleRemoveEditItem, customers, setEditForm,
  formatCurrency, editComputedSubtotal,
  editComputedDiscount, editComputedTotal,
  editComputedDue, savingEdit,
  handleEditDiscountTypeChange,
}) {
  useEffect(() => {
    if (!editingSale) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeEditModal();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [editingSale, closeEditModal]);

  if (!editingSale) return null;
  const inputClass = input;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sales-edit-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="max-h-[95vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-5 py-4">
          <div>
            <h3 id="sales-edit-modal-title" className="text-base font-bold text-gray-800">
              Edit Sale{' '}
              <span className="text-blue-600">#{editingSale._id.slice(-6).toUpperCase()}</span>
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">Modify items, customer, and payment details</p>
          </div>
          <button
            onClick={closeEditModal}
            type="button"
            aria-label="Close edit sale modal"
            className="rounded-xl p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleUpdateSale} className="p-5 space-y-4">
          <FormError message={error} />

          {/* Items */}
          <div className="rounded-xl border border-gray-200">
            <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
              <div>
                <h4 className="text-sm font-semibold text-gray-800">Sale Items</h4>
                <p className="text-xs text-gray-400">Add or remove products</p>
              </div>
              <button
                type="button"
                onClick={handleAddEditItem}
                aria-label="Add item to sale"
                className="rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-blue-700 active:scale-[0.98]"
              >
                + Add Item
              </button>
            </div>
            <div className="space-y-3 p-4">
              {editForm.items.length === 0 ? (
                <p className="py-4 text-center text-sm text-gray-400">No items. Add a product above.</p>
              ) : (
                editForm.items.map((item, index) => (
                  <EditItemRow
                    key={`${item.product}-${index}`}
                    item={item} index={index} products={products}
                    formatCurrency={formatCurrency}
                    onItemChange={handleEditItemChange}
                    onRemove={handleRemoveEditItem}
                  />
                ))
              )}
            </div>
          </div>

          {/* FIX: Discount Section */}
          {editComputedSubtotal > 0 && (
            <div className="rounded-xl border border-gray-200 bg-white p-3 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-600">
                <Tag size={13} /> Discount
              </div>
              <div className="flex gap-1.5" role="radiogroup" aria-label="Discount type">
                {['none', 'fixed', 'percentage'].map(type => (
                  <button
                    key={type}
                    type="button"
                    role="radio"
                    aria-checked={editForm.discountType === type}
                    onClick={() => handleEditDiscountTypeChange(type)}
                    className={`flex-1 rounded-lg border py-1.5 text-[11px] font-semibold transition
                      ${editForm.discountType === type
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 bg-gray-50 text-gray-500 hover:border-gray-300'}`}
                  >
                    {type === 'none' ? 'None' : type === 'fixed' ? 'Fixed ৳' : 'Percent %'}
                  </button>
                ))}
              </div>
              {editForm.discountType !== 'none' && (
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    aria-label="Discount value"
                    max={editForm.discountType === 'percentage' ? 100 : undefined}
                    value={editForm.discountValue}
                    onChange={e => setEditForm(prev => ({ ...prev, discountValue: e.target.value }))}
                    placeholder={editForm.discountType === 'fixed' ? 'Amount in ৳' : 'Percent 0-100'}
                    className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
                  />
                  {editComputedDiscount > 0 && (
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-green-600">
                      -{formatCurrency(editComputedDiscount)}
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Customer & Payment */}
          <div className="rounded-xl border border-gray-200 p-4 space-y-3">
            <h4 className="text-sm font-semibold text-gray-800">Customer & Payment</h4>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="edit-sale-customer" className="mb-1 block text-xs font-medium text-gray-600">
                  Saved Customer
                </label>
                <select
                  id="edit-sale-customer"
                  value={editForm.customerRef}
                  onChange={e => setEditForm(prev => ({
                    ...prev, customerRef: e.target.value,
                    customerName: e.target.value ? '' : prev.customerName,
                  }))}
                  className={inputClass}
                >
                  <option value="">Walk-in Customer</option>
                  {customers.map(c => (
                    <option key={c._id} value={c._id}>{c.customerId} - {c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="edit-sale-walkin-name" className="mb-1 block text-xs font-medium text-gray-600">
                  Walk-in Name
                </label>
                <input
                  id="edit-sale-walkin-name"
                  type="text"
                  value={editForm.customerName}
                  onChange={e => setEditForm(prev => ({ ...prev, customerName: e.target.value }))}
                  disabled={!!editForm.customerRef}
                  placeholder="Enter walk-in customer name"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="edit-sale-payment-method" className="mb-1 block text-xs font-medium text-gray-600">
                  Payment Method
                </label>
                <select
                  id="edit-sale-payment-method"
                  value={editForm.paymentMethod}
                  onChange={e => setEditForm(prev => ({ ...prev, paymentMethod: e.target.value }))}
                  className={inputClass}
                >
                  <option value="Cash">Cash</option>
                  <option value="Bkash">Bkash</option>
                  <option value="Nagad">Nagad</option>
                  <option value="Card">Card</option>
                  <option value="Bank">Bank</option>
                </select>
              </div>
              <div>
                <label htmlFor="edit-sale-paid-amount" className="mb-1 block text-xs font-medium text-gray-600">
                  Paid Amount
                </label>
                <input
                  id="edit-sale-paid-amount"
                  type="number"
                  min="0"
                  step="0.01"
                  value={editForm.paidAmount}
                  onChange={e => setEditForm(prev => ({ ...prev, paidAmount: e.target.value }))}
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* Summary — FIX: subtotal + discount + total */}
          <div className="rounded-xl border border-gray-100 bg-gray-50 p-3 space-y-1.5 text-sm">
            <div className="flex justify-between text-gray-500">
              <span>Subtotal</span>
              <span>{formatCurrency(editComputedSubtotal)}</span>
            </div>
            {editComputedDiscount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Discount</span>
                <span>-{formatCurrency(editComputedDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-gray-800 border-t border-gray-200 pt-1.5">
              <span>Total</span>
              <span>{formatCurrency(editComputedTotal)}</span>
            </div>
            <div className={`flex justify-between font-semibold ${editComputedDue > 0 ? 'text-red-600' : 'text-green-600'}`}>
              <span>Due</span>
              <span>{formatCurrency(editComputedDue)}</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={closeEditModal}
              className="flex-1 rounded-xl border border-gray-300 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 active:scale-[0.98]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingEdit}
              className="flex-1 rounded-xl bg-blue-600 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 active:scale-[0.98] disabled:opacity-60"
            >
              {savingEdit ? 'Updating...' : 'Update Sale'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
