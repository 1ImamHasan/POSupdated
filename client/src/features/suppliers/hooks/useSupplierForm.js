import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createSupplier, updateSupplier, getSupplierById } from '@/features/suppliers/api/suppliersApi';
import { getErrorMessage, logError } from '@/utils/error';
import { useToast } from '@/context/ToastContext';

const EMPTY = { name: '', phone: '', email: '', address: '', notes: '' };

export default function useSupplierForm() {
  const [form,       setForm]       = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState('');
  const navigate  = useNavigate();
  const { id }    = useParams();
  const toast     = useToast();
  const isEditing = Boolean(id);

  useEffect(() => {
    if (!id) return;
    async function fetch() {
      try {
        setLoading(true);
        const data = await getSupplierById(id);
        setForm({
          name:    data.name    || '',
          phone:   data.phone   || '',
          email:   data.email   || '',
          address: data.address || '',
          notes:   data.notes   || '',
        });
      } catch (err) {
        logError('useSupplierForm.fetch', err);
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }
    fetch();
  }, [id]);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (error) setError('');
  }, [error]);

  function validate() {
    if (!form.name.trim()) return 'Supplier name is required.';
    return null;
  }

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    const validErr = validate();
    if (validErr) { setError(validErr); return; }
    try {
      setSubmitting(true);
      setError('');
      if (isEditing) {
        await updateSupplier(id, form);
        toast.success('Supplier updated');
      } else {
        await createSupplier(form);
        toast.success('Supplier added');
      }
      navigate('/suppliers');
    } catch (err) {
      logError('useSupplierForm.handleSubmit', err);
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }, [form, id, isEditing, navigate, toast]);

  return { form, handleChange, submitting, loading, error, isEditing, handleSubmit };
}
