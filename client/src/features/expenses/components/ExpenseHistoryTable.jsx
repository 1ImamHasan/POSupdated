import { useState } from 'react';
import ConfirmModal from '@/components/ui/ConfirmModal';
import DataTable, { Td } from '@/components/ui/DataTable';
import { formatDate } from '@/utils/format';
import { TableLoading, TableEmpty } from '@/components/ui/TableStates';

const COLUMNS = ['Title', 'Category', 'Amount', 'Date', 'Action'];

export default function ExpenseHistoryTable({ expenses, loading, onDelete, onView }) {
  const [confirmId, setConfirmId] = useState(null);

  if (loading) return <TableLoading rows={5} cols={5} />;
  if (expenses.length === 0)
    return (
      <TableEmpty
        title="No expenses recorded"
        subtitle="Add your first expense to see it here."
      />
    );

  return (
    <div className="w-full">
      {/* Mobile cards — click to view */}
      <div className="space-y-3 lg:hidden">
        {expenses.map(expense => (
          <div
            key={expense._id}
            onClick={() => onView(expense._id)}
            className="cursor-pointer rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:border-blue-200 hover:shadow-md active:scale-[0.99]"
          >
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-gray-800">{expense.title}</h4>
                <p className="text-xs text-gray-500">{expense.category} · {formatDate(expense.expenseDate)}</p>
              </div>
              <span className="font-bold text-red-600">৳{Number(expense.amount).toLocaleString()}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop table */}
      <DataTable columns={COLUMNS}>
        {expenses.map(expense => (
          <tr
            key={expense._id}
            onClick={() => onView(expense._id)}
            className="cursor-pointer hover:bg-blue-50"
          >
            <Td className="font-medium">{expense.title}</Td>
            <Td>{expense.category}</Td>
            <Td className="font-medium text-red-600">৳{Number(expense.amount).toLocaleString()}</Td>
            <Td>{formatDate(expense.expenseDate)}</Td>
            <Td onClick={e => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => setConfirmId(expense._id)}
                className="rounded-xl border border-red-200 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50 active:scale-[0.98]"
              >
                Delete
              </button>
            </Td>
          </tr>
        ))}
      </DataTable>

      <ConfirmModal
        isOpen={!!confirmId}
        title="Delete expense"
        message="Are you sure you want to delete this expense? This action cannot be undone."
        confirmText="Delete"
        variant="danger"
        onConfirm={() => { onDelete(confirmId); setConfirmId(null); }}
        onClose={() => setConfirmId(null)}
      />
    </div>
  );
}
