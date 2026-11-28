import PageHeader from '@/components/layout/PageHeader';
import SectionCard from '@/components/layout/SectionCard';
import SupplierForm from '@/features/suppliers/components/SupplierForm';
import useSupplierForm from '@/features/suppliers/hooks/useSupplierForm';

export default function AddSupplier() {
  const form = useSupplierForm();

  if (form.loading) {
    return <div className="h-40 animate-pulse rounded-2xl bg-white border border-gray-100" />;
  }

  return (
    <div className="space-y-3">
      <PageHeader
        title={form.isEditing ? 'Edit Supplier' : 'Add Supplier'}
        subtitle={form.isEditing ? 'Update supplier info' : 'Add a new supplier'}
        actionText="Suppliers"
        actionTo="/suppliers"
      />
      <SectionCard title="Supplier Details">
        <SupplierForm {...form} />
      </SectionCard>
    </div>
  );
}
