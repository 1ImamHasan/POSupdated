import { useEffect, useRef } from 'react';
import { CheckCircle2, Printer, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function CheckoutSuccessModal({ sale, onClose, onNewSale }) {
  const navigate = useNavigate();
  const printButtonRef = useRef(null);

  useEffect(() => {
    if (sale) {
      printButtonRef.current?.focus();
    }
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sale, onClose]);

  if (!sale) return null;

  function handlePrint() {
    onClose();
    navigate(`/invoice/${sale._id}`);
  }

  const invoiceNo = sale.invoiceNumber || sale._id?.slice(-6).toUpperCase() || 'RECEIPT';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-success-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 text-green-600 mb-3 shadow-inner">
            <CheckCircle2 size={32} aria-hidden="true" />
          </div>
          <h3 id="checkout-success-title" className="text-lg font-bold text-gray-900">
            Sale Recorded!
          </h3>
          <p className="text-xs font-semibold text-blue-600 mt-1">
            Invoice #{invoiceNo}
          </p>
        </div>

        <div className="mt-4 rounded-xl border border-gray-100 bg-gray-50 p-3.5 space-y-2 text-sm">
          <div className="flex justify-between text-gray-600">
            <span>Total Amount</span>
            <span className="font-bold text-gray-900">৳ {sale.totalAmount}</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Paid Amount</span>
            <span className="font-semibold text-green-600">৳ {sale.paidAmount}</span>
          </div>
          {sale.dueAmount > 0 && (
            <div className="flex justify-between text-gray-600 border-t border-gray-200 pt-1.5">
              <span>Due Balance</span>
              <span className="font-bold text-red-600">৳ {sale.dueAmount}</span>
            </div>
          )}
        </div>

        <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={onNewSale}
            className="flex-1 rounded-xl border border-gray-300 py-2.5 px-4 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus size={16} aria-hidden="true" />
            New Sale
          </button>
          <button
            ref={printButtonRef}
            type="button"
            onClick={handlePrint}
            className="flex-1 rounded-xl bg-blue-600 py-2.5 px-4 text-sm font-semibold text-white hover:bg-blue-700 shadow-sm shadow-blue-200 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Printer size={16} aria-hidden="true" />
            Print Receipt
          </button>
        </div>
      </div>
    </div>
  );
}
