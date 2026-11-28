import FormCard from '@/components/form/FormCard';
import FormError from '@/components/form/FormError';
import FormGrid from '@/components/form/FormGrid';
import FormActions from '@/components/form/FormActions';

export default function CustomerForm({
  form,
  error,
  submitting,
  editingId,
  onChange,
  onSubmit,
  onReset,
}) {
  return (
    <FormCard
      title={editingId ? 'Update Customer' : 'Add New Customer'}
      onSubmit={onSubmit}
      footer={
        <FormActions
          submitting={submitting}
          editing={!!editingId}
          addLabel="Add Customer"
          updateLabel="Update Customer"
          onReset={onReset}
        />
      }
    >
      <FormGrid>
        <div>
          <label htmlFor="customer-name" className="mb-1 block text-sm font-medium text-gray-700">
            Name
          </label>
          <input
            id="customer-name"
            type="text"
            name="name"
            autoComplete="name"
            value={form.name || ''}
            onChange={onChange}
            placeholder="e.g. Rahim Ali"
            className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition-colors focus:border-blue-500"
            required
          />
        </div>

        <div>
          <label htmlFor="customer-phone" className="mb-1 block text-sm font-medium text-gray-700">
            Phone
          </label>
          <input
            id="customer-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            name="phone"
            value={form.phone || ''}
            onChange={onChange}
            placeholder="e.g. 017xxxxxxxx"
            className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition-colors focus:border-blue-500"
            required
          />
        </div>

        <div>
          <label htmlFor="customer-address" className="mb-1 block text-sm font-medium text-gray-700">
            Address
          </label>
          <input
            id="customer-address"
            type="text"
            name="address"
            autoComplete="street-address"
            value={form.address || ''}
            onChange={onChange}
            placeholder="Optional address"
            className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition-colors focus:border-blue-500"
          />
        </div>

        <div className="md:col-span-2">
          <label htmlFor="customer-note" className="mb-1 block text-sm font-medium text-gray-700">
            Note
          </label>
          <input
            id="customer-note"
            type="text"
            name="note"
            value={form.note || ''}
            onChange={onChange}
            placeholder="Additional information (Optional)"
            className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition-colors focus:border-blue-500"
          />
        </div>
      </FormGrid>

      {error && <FormError message={error} id="customer-form-error" />}
    </FormCard>
  );
}
