import { Plus } from 'lucide-react';

export default function SaleActionPanel({ submitting, isLoading, cartItems }) {
  const isEmpty = cartItems.length === 0;
  const isDisabled = submitting || isLoading || isEmpty;

  function getLabel() {
    if (submitting) return 'Creating Sale...';
    if (isLoading) return 'Loading...';
    if (isEmpty) return 'Add products to cart';
    return 'Create Sale';
  }

  return (
    <button
      type="submit"
      disabled={isDisabled}
      className={`w-full rounded-xl px-4 py-3.5 text-base font-bold transition active:scale-[0.98] disabled:cursor-not-allowed
        ${
          isEmpty
            ? 'border border-dashed border-gray-300 bg-gray-50 text-gray-600'
            : 'bg-blue-600 text-white shadow-lg shadow-blue-200 hover:bg-blue-700 hover:shadow-blue-300 disabled:opacity-60 disabled:shadow-none cursor-pointer'
        }`}
    >
      {getLabel() === 'Create Sale' ? (
        <>
          <Plus size={16} className="inline mr-1" aria-hidden="true" /> Create Sale
        </>
      ) : (
        getLabel()
      )}
    </button>
  );
}
