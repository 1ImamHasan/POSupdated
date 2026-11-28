import PageHeader from '@/components/layout/PageHeader';
import ExpenseSummaryCards from '@/features/expenses/components/ExpenseSummaryCards';
import ExpenseForm from '@/features/expenses/components/ExpenseForm';
import useExpenses from '@/features/expenses/hooks/useExpenses';

export default function Expenses() {
  const {
    totalRecords,
    form,
    error,
    loading,
    submitting,
    totalExpenses,
    handleChange,
    handleSubmit,
    resetForm,
  } = useExpenses();

  return (
    <div className="space-y-3">
      <PageHeader
        title="Expenses"
        subtitle="Track daily spending"
        actionText="View History"
        actionTo="/expense-history"
      />

      <ExpenseSummaryCards
          loading={loading}
          totalRecords={totalRecords}
          totalAmount={totalExpenses}
          recordsTitle="Expense Records"
          recordsIcon="History"
          recordsSubtitle="Total entries recorded"
          totalTitle="Total Expense"
          totalIcon="Receipt"
          totalSubtitle="Total money spent"
        />

      <div className="mt-4">
        <ExpenseForm
          form={form}
          error={error}
          submitting={submitting}
          onChange={handleChange}
          onSubmit={handleSubmit}
          onReset={resetForm}
        />
      </div>
    </div>
  );
}
