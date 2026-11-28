import { input } from '@/services/theme';
const inputClass = input;

const labelClass =
  'mb-1 block text-[11px] font-semibold uppercase tracking-wider text-gray-500';

function generatePreviewId() {
  return Math.random().toString(36).slice(-6).toUpperCase();
}

export default function BillingForm({ form, saving, handleChange }) {
  const prefix = form.invoicePrefix || 'INV';
  const previewId = generatePreviewId();

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <div>
        <label className={labelClass}>Currency Symbol</label>
        <select
          name="currencySymbol"
          value={form.currencySymbol}
          onChange={handleChange}
          disabled={saving}
          className={inputClass}
        >
          <option value="৳">৳ — Bangladeshi Taka</option>
          <option value="$">$ — US Dollar</option>
          <option value="€">€ — Euro</option>
          <option value="£">£ — British Pound</option>
          <option value="₹">₹ — Indian Rupee</option>
        </select>
      </div>



      <div>
        <label className={labelClass}>Invoice Prefix</label>
        <input
          type="text"
          name="invoicePrefix"
          value={form.invoicePrefix}
          onChange={handleChange}
          placeholder="e.g. INV"
          maxLength={6}
          disabled={saving}
          className={inputClass}
        />
        <p className="mt-1 text-[10px] text-gray-400">
          Preview: {prefix}-{previewId}
        </p>
      </div>

      <div>
        <label className={labelClass}>Low Stock Alert (units)</label>
        <input
          type="number"
          name="lowStockThreshold"
          value={form.lowStockThreshold}
          onChange={handleChange}
          placeholder="e.g. 5"
          min="1"
          max="100"
          disabled={saving}
          className={inputClass}
        />
        <p className="mt-1 text-[10px] text-gray-400">0 stock = Out of Stock</p>
      </div>
    </div>
  );
}
