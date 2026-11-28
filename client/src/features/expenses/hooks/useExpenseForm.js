import { useCallback, useState } from 'react';
import { createExpense } from '@/features/expenses/api/expensesApi';
import { createEmptyExpenseForm } from '@/features/expenses/utils/expenseUtils';
import { getErrorMessage, logError } from '@/utils/error';
import { useToast } from '@/context/ToastContext';

function validate(form) {
  if (!form.title.trim())                            return 'Expense title is required.';
  if (!form.category.trim())                         return 'Category is required.';
  if (form.amount === '' || Number(form.amount) <= 0) return 'Amount must be greater than 0.';
  if (!form.expenseDate)                             return 'Expense date is required.';
  return null;
}

function toPayload(form) {
  return {
    title:       form.title.trim(),
    category:    form.category.trim(),
    amount:      Number(form.amount),
    note:        form.note.trim(),
    expenseDate: form.expenseDate,
  };
}

export default function useExpenseForm(onExpenseCreated) {
  const [form, setForm]         = useState(createEmptyExpenseForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]       = useState('');
  const toast = useToast();

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (error) setError('');
  }, [error]);

  const resetForm = useCallback(() => {
    setForm(createEmptyExpenseForm());
    setError('');
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    const validationError = validate(form);
    if (validationError) { setError(validationError); return; }

    try {
      setSubmitting(true);
      setError('');
      const saved = await createExpense(toPayload(form));
      onExpenseCreated?.(saved);
      toast.success('Expense added');
      resetForm();
    } catch (err) {
      logError('useExpenseForm.handleSubmit', err);
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return { form, error, submitting, handleChange, handleSubmit, resetForm };
}
