import { useEffect, useState } from 'react';
import { getExpenseById } from '@/features/expenses/api/expensesApi';
import { formatDate, formatCurrency } from '@/utils/format';
import { getErrorMessage, logError } from '@/utils/error';

export default function ExpenseDetailModal({ id, onClose, onDelete }) {
  const [expense, setExpense] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getExpenseById(id)
      .then(data => setExpense(data))
      .catch(err => {
        logError('ExpenseDetailModal', err);
        setError(getErrorMessage(err));
      })
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="expense-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
    >
      <div className="w-full max-w-md rounded-2xl bg-white shadow-xl">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <h3 id="expense-detail-title" className="text-base font-bold text-gray-800">
            Expense Details
          </h3>
          <button
            onClick={onClose}
            aria-label="Close expense details"
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-4">
          {loading && (
            <div className="space-y-3 animate-pulse">
              {[1,2,3,4].map(i => (
                <div key={i} className="h-8 rounded-xl bg-gray-100" />
              ))}
            </div>
          )}

          {error && (
            <p role="alert" className="text-sm text-red-600">{error}</p>
          )}

          {expense && !loading && (
            <div className="space-y-3">
              <Row label="Title"    value={expense.title} />
              <Row label="Category" value={expense.category} />
              <Row label="Amount"   value={formatCurrency(expense.amount)} valueClass="font-bold text-red-600" />
              <Row label="Date"     value={formatDate(expense.expenseDate)} />
              {expense.note && <Row label="Note" value={expense.note} />}
              <Row label="Added"    value={formatDate(expense.createdAt)} />
            </div>
          )}
        </div>

        {/* Footer */}
        {expense && (
          <div className="flex gap-2 border-t border-gray-100 px-5 py-4">
            <button
              onClick={onClose}
              className="flex-1 rounded-xl border border-gray-200 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Close
            </button>
            <button
              onClick={() => { onDelete(expense._id); onClose(); }}
              className="flex-1 rounded-xl border border-red-200 bg-red-50 py-2 text-sm font-medium text-red-600 hover:bg-red-100"
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ label, value, valueClass = 'text-gray-800' }) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl bg-gray-50 px-4 py-2.5">
      <span className="text-sm text-gray-500">{label}</span>
      <span className={`text-sm font-medium ${valueClass}`}>{value}</span>
    </div>
  );
}
