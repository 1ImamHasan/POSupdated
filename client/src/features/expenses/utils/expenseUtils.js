export { formatDate as formatExpenseDate } from '@/utils/format';

export const createEmptyExpenseForm = () => ({
  title: '',
  category: '',
  amount: '',
  note: '',
  expenseDate: new Date().toISOString().split('T')[0],
});

export const calculateTotalExpenses = (expenses = []) => {
  return expenses.reduce((sum, item) => sum + Number(item?.amount || 0), 0);
};
