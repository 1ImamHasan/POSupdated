import { useState, useCallback } from 'react';
import { getErrorMessage, logError } from '@/utils/error';

/**
 * useFormState — generic form state manager.
 * Handles change, reset, and async submit with proper error handling.
 */
export default function useFormState(initialValues) {
  const [form, setForm]           = useState(initialValues);
  const [error, setError]         = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (error) setError('');
  }, [error]);

  const resetForm = useCallback(() => {
    setForm(initialValues);
    setError('');
  }, [initialValues]);

  const withSubmit = useCallback(async (submitFn) => {
    try {
      setSubmitting(true);
      setError('');
      await submitFn(form);
    } catch (err) {
      const message = getErrorMessage(err);
      logError('useFormState.withSubmit', err);
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }, [form]);

  return {
    form,
    setForm,
    error,
    setError,
    submitting,
    handleChange,
    resetForm,
    withSubmit,
  };
}
