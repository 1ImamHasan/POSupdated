import { useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function WalkInDueConfirmModal({
  walkInName,
  cartItems,
  onClose,
}) {
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  function handleAddCustomer() {
    try {
      sessionStorage.setItem('sales_cart', JSON.stringify(cartItems));
      sessionStorage.setItem('sales_prefill_customer', walkInName);
    } catch {
      // sessionStorage may not be available
    }
    onClose();
    navigate('/add-customer', {
      state: { prefillName: walkInName, returnTo: '/sales' },
    });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="walkin-due-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-yellow-100">
            <AlertTriangle size={20} className="text-yellow-600" />
          </div>
          <div>
            <h3 id="walkin-due-title" className="font-bold text-gray-900">Due Not Allowed</h3>
            <p className="text-xs text-gray-500">
              Walk-in customers must pay in full
            </p>
          </div>
        </div>

        <p className="mb-4 text-sm text-gray-600">
          To allow due/partial payment, please save{' '}
          <span className="font-semibold text-gray-800">
            "{walkInName || 'this customer'}"
          </span>{' '}
          as a registered customer first.
        </p>

        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 rounded-xl border border-gray-300 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleAddCustomer}
            className="flex-1 rounded-xl bg-blue-600 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            Add Customer
          </button>
        </div>
      </div>
    </div>
  );
}
