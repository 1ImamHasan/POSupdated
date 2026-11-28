import Button from '@/components/ui/Button';
import FormError from '@/components/form/FormError';

export default function SupplierForm({ form, handleChange, submitting, error, isEditing, handleSubmit }) {
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormError message={error} id="supplier-form-error" />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="supplier-name" className="mb-1 block text-xs font-medium text-gray-600">
            Supplier Name *
          </label>
          <input
            id="supplier-name"
            name="name"
            autoComplete="organization"
            value={form.name}
            onChange={handleChange}
            placeholder="Supplier name"
            required
            className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="supplier-phone" className="mb-1 block text-xs font-medium text-gray-600">
            Phone
          </label>
          <input
            id="supplier-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={form.phone}
            onChange={handleChange}
            placeholder="Phone number"
            className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="supplier-email" className="mb-1 block text-xs font-medium text-gray-600">
            Email
          </label>
          <input
            id="supplier-email"
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Email address"
            className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="supplier-address" className="mb-1 block text-xs font-medium text-gray-600">
            Address
          </label>
          <input
            id="supplier-address"
            name="address"
            autoComplete="street-address"
            value={form.address}
            onChange={handleChange}
            placeholder="Address"
            className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label htmlFor="supplier-notes" className="mb-1 block text-xs font-medium text-gray-600">
          Notes
        </label>
        <textarea
          id="supplier-notes"
          name="notes"
          value={form.notes}
          onChange={handleChange}
          placeholder="Optional notes..."
          rows={2}
          className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none resize-none"
        />
      </div>

      <Button
        type="submit"
        variant="primary"
        className="w-full"
        loading={submitting}
        disabled={submitting}
      >
        {submitting ? 'Saving...' : isEditing ? 'Update Supplier' : 'Add Supplier'}
      </Button>
    </form>
  );
}
