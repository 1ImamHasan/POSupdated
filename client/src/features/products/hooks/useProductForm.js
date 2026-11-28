import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  createProduct,
  getProductById,
  updateProductById,
} from '@/features/products/api/productsApi';
import { getErrorMessage, logError } from '@/utils/error';
import { useToast } from '@/context/ToastContext';

const EMPTY_FORM = {
  name: '',
  category: '',
  salePrice: '',
  unit: '',
  barcode: '',
};

function generateBarcode() {
  const ts = Date.now().toString().slice(-7);
  const rand = Math.floor(Math.random() * 100)
    .toString()
    .padStart(2, '0');
  return `BAR${ts}${rand}`;
}

function validate(form) {
  if (!form.name.trim()) return 'Product name is required.';
  if (!form.category.trim()) return 'Category is required.';
  if (!form.salePrice || Number(form.salePrice) <= 0)
    return 'Sale price must be greater than 0.';
  if (!form.unit.trim()) return 'Unit is required.';
  return null;
}

function toPayload(form) {
  return {
    ...form,
    salePrice: Number(form.salePrice),
  };
}

export default function useProductForm() {
  const [form, setForm] = useState(EMPTY_FORM);
  // stock/purchasePrice এডিট করা যায় না — শুধু read-only display-এর জন্য আলাদা রাখা
  const [currentStock, setCurrentStock] = useState(null);
  const [currentPurchasePrice, setCurrentPurchasePrice] = useState(null);
  const [error, setError] = useState('');
  const [loadingProduct, setLoadingProduct] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const { id: editingId } = useParams();
  const toast = useToast();

  const fetchSingleProduct = useCallback(async () => {
    if (!editingId) return;
    try {
      setLoadingProduct(true);
      setError('');
      const product = await getProductById(editingId);
      setForm({
        name: product.name || '',
        category: product.category || '',
        salePrice: product.salePrice ?? '',
        unit: product.unit || '',
        barcode: product.barcode || '',
      });
      setCurrentStock(product.stock ?? 0);
      setCurrentPurchasePrice(product.purchasePrice ?? 0);
    } catch (err) {
      logError('useProductForm.fetchSingleProduct', err);
      setError(getErrorMessage(err));
    } finally {
      setLoadingProduct(false);
    }
  }, [editingId]);

  // mount/editingId-change হলে product fetch করা — legitimate fetch-on-mount effect,
  // state-sync antipattern নয়, তাই এই নির্দিষ্ট লাইনে rule suppress করা হলো
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchSingleProduct();
  }, [fetchSingleProduct]);

  const handleChange = useCallback(
    e => {
      const { name, value } = e.target;
      setForm(prev => ({ ...prev, [name]: value }));
      if (error) setError('');
    },
    [error]
  );

  const handleGenerateBarcode = useCallback(() => {
    setForm(prev => ({ ...prev, barcode: generateBarcode() }));
  }, []);

  const handleReset = useCallback(() => {
    setForm(EMPTY_FORM);
    setError('');
  }, []);

  const handleSubmit = useCallback(
    async e => {
      e.preventDefault();
      const validationError = validate(form);
      if (validationError) {
        setError(validationError);
        return;
      }

      try {
        setSubmitting(true);
        setError('');
        if (editingId) {
          await updateProductById(editingId, toPayload(form));
          toast.success('Product updated');
        } else {
          await createProduct(toPayload(form));
          toast.success('Product added successfully');
        }
        navigate('/products');
      } catch (err) {
        logError('useProductForm.handleSubmit', err);
        toast.error(getErrorMessage(err));
      } finally {
        setSubmitting(false);
      }
    },
    [form, editingId, toast, navigate]
  );

  return {
    form,
    error,
    editingId,
    currentStock,
    currentPurchasePrice,
    loadingProduct,
    submitting,
    handleChange,
    handleReset,
    handleSubmit,
    handleGenerateBarcode,
  };
}
