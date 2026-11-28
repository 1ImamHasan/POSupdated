import PageHeader from '@/components/layout/PageHeader';
import CustomerForm from '@/features/customers/components/CustomerForm';
import useCustomerForm from '@/features/customers/hooks/useCustomerForm';

export default function AddCustomer() {
  const {
    form,
    error,
    loadingCustomer,
    submitting,
    editingId,
    handleChange,
    handleSubmit,
    resetForm,
  } = useCustomerForm();

  if (loadingCustomer) {
    return (
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <p className="text-gray-500">Loading customer data...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title={editingId ? 'Edit Customer' : 'Add Customer'}
        subtitle={
          editingId ? 'Update customer details.' : 'Add a new customer.'
        }
        actionText="Back to Customers"
        actionTo="/customers"
      />

      <CustomerForm
        form={form}
        error={error}
        submitting={submitting}
        editingId={editingId}
        onChange={handleChange}
        onSubmit={handleSubmit}
        onReset={resetForm}
      />
    </div>
  );
}
