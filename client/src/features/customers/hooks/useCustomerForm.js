import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { createCustomer, getCustomerById, updateCustomer } from '@/features/customers/api/customersApi';
import { getErrorMessage, logError } from '@/utils/error';
import { useToast } from '@/context/ToastContext';

const EMPTY_FORM = { name: '', phone: '', address: '', note: '' };

function validate(form) {
  if (!form.name.trim())  return 'Customer name is required.';
  if (!form.phone.trim()) return 'Phone number is required.';
  return null;
}

export default function useCustomerForm() {
  const navigate  = useNavigate();
  const { id: editingId } = useParams();
  const location  = useLocation();
  const prefillName = location.state?.prefillName || '';

  const [form, setForm]               = useState({ ...EMPTY_FORM, name: prefillName });
  const [loadingCustomer, setLoadingCustomer] = useState(false);
  const [submitting, setSubmitting]   = useState(false);
  const [error, setError]             = useState('');
  const toast = useToast();

  useEffect(() => {
    if (!editingId) return;
    (async () => {
      try {
        setLoadingCustomer(true);
        setError('');
        const res  = await getCustomerById(editingId);
        const data = res?.customer || res;
        if (!data) throw new Error('Customer not found.');
        setForm({
          name:    data.name    || '',
          phone:   data.phone   || '',
          address: data.address || '',
          note:    data.note    || '',
        });
      } catch (err) {
        logError('useCustomerForm.fetch', err);
        setError(getErrorMessage(err));
      } finally {
        setLoadingCustomer(false);
      }
    })();
  }, [editingId]);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (error) setError('');
  }, [error]);

  const resetForm = useCallback(() => {
    setForm(EMPTY_FORM);
    setError('');
  }, []);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    const validationError = validate(form);
    if (validationError) { setError(validationError); return; }

    try {
      setSubmitting(true);
      setError('');
      if (editingId) {
        await updateCustomer(editingId, form);
        toast.success('Customer updated');
      } else {
        await createCustomer(form);
        toast.success('Customer added successfully');
      }
      navigate(location.state?.returnTo || '/customers');
    } catch (err) {
      logError('useCustomerForm.submit', err);
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }, [form, editingId, navigate, location.state]);

  return {
    form, error, editingId,
    loadingCustomer, submitting,
    handleChange, handleSubmit, resetForm,
  };
}
