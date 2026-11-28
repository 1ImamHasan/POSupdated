import useExpensesData from './useExpensesData';
import useExpenseForm from './useExpenseForm';

export default function useExpenses() {
  const { stats, loading, fetchStats } = useExpensesData();

  const { form, error, submitting, handleChange, handleSubmit, resetForm } =
    useExpenseForm(() => fetchStats());

  return {
    totalRecords: stats.totalRecords,
    totalExpenses: stats.totalAmount,
    form,
    error,
    loading,
    submitting,
    handleChange,
    handleSubmit,
    resetForm,
  };
}
