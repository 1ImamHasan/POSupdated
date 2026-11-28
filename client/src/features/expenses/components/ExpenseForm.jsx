import FormCard    from '@/components/form/FormCard';
import FormError   from '@/components/form/FormError';
import FormGrid    from '@/components/form/FormGrid';
import FormActions from '@/components/form/FormActions';

const INPUT_CLASS = 'w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500';

function Field({ label, htmlFor, children }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1 block text-sm font-medium text-gray-700">
        {label}
      </label>
      {children}
    </div>
  );
}

export default function ExpenseForm({ form, error, submitting, onChange, onSubmit, onReset }) {
  return (
    <FormCard
      title="Add New Expense"
      onSubmit={onSubmit}
      footer={<FormActions submitting={submitting} addLabel="Add Expense" onReset={onReset} />}
    >
      <FormError message={error} id="expense-form-error" />
      <FormGrid>
        <Field label="Title" htmlFor="expense-title">
          <input
            id="expense-title"
            type="text"
            name="title"
            value={form.title}
            onChange={onChange}
            placeholder="e.g. Shop Rent"
            required
            className={INPUT_CLASS}
          />
        </Field>

        <Field label="Category" htmlFor="expense-category">
          <input
            id="expense-category"
            type="text"
            name="category"
            value={form.category}
            onChange={onChange}
            placeholder="e.g. Rent / Utility / Transport"
            required
            className={INPUT_CLASS}
          />
        </Field>

        <Field label="Amount" htmlFor="expense-amount">
          <input
            id="expense-amount"
            type="number"
            inputMode="decimal"
            step="0.01"
            name="amount"
            value={form.amount}
            onChange={onChange}
            placeholder="e.g. 500"
            min="0"
            required
            className={INPUT_CLASS}
          />
        </Field>

        <Field label="Expense Date" htmlFor="expense-date">
          <input
            id="expense-date"
            type="date"
            name="expenseDate"
            value={form.expenseDate}
            onChange={onChange}
            required
            className={INPUT_CLASS}
          />
        </Field>

        <div className="md:col-span-2">
          <Field label="Note" htmlFor="expense-note">
            <input
              id="expense-note"
              type="text"
              name="note"
              value={form.note}
              onChange={onChange}
              placeholder="Optional note"
              className={INPUT_CLASS}
            />
          </Field>
        </div>
      </FormGrid>
    </FormCard>
  );
}
