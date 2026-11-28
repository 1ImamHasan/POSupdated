import PageHeader from '@/components/layout/PageHeader';
import ProductForm from '@/features/products/components/ProductForm';
import useProductForm from '@/features/products/hooks/useProductForm';

export default function AddProduct() {
  const {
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
  } = useProductForm();

  if (loadingProduct) {
    return <p className="text-sm text-gray-500">Loading product...</p>;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={editingId ? 'Edit Product' : 'Add Product'}
        subtitle={editingId ? 'Update product details.' : 'Add a new product.'}
        actionText="Back to Products"
        actionTo="/products"
      />

      <ProductForm
        form={form}
        error={error}
        editingId={editingId}
        currentStock={currentStock}
        currentPurchasePrice={currentPurchasePrice}
        submitting={submitting}
        onChange={handleChange}
        onSubmit={handleSubmit}
        onReset={handleReset}
        onGenerateBarcode={handleGenerateBarcode}
      />
    </div>
  );
}
