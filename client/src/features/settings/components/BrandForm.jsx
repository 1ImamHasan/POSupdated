import { input } from '@/services/theme';
const inputClass = input;

const labelClass =
  'mb-1 block text-[11px] font-semibold uppercase tracking-wider text-gray-500';

export default function BrandForm({ form, saving, handleChange }) {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      <div>
        <label className={labelClass}>Shop Name</label>
        <input
          type="text"
          name="shopName"
          value={form.shopName}
          onChange={handleChange}
          placeholder="e.g. Hasan Store"
          disabled={saving}
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>Shop Phone</label>
        <input
          type="text"
          name="shopPhone"
          value={form.shopPhone}
          onChange={handleChange}
          placeholder="e.g. 017xxxxxxxx"
          disabled={saving}
          className={inputClass}
        />
      </div>

      <div className="md:col-span-2">
        <label className={labelClass}>Shop Address</label>
        <input
          type="text"
          name="shopAddress"
          value={form.shopAddress}
          onChange={handleChange}
          placeholder="e.g. Gazipur, Dhaka"
          disabled={saving}
          className={inputClass}
        />
      </div>

      <div className="md:col-span-2">
        <label className={labelClass}>Invoice Footer / Tagline</label>
        <input
          type="text"
          name="shopTagline"
          value={form.shopTagline}
          onChange={handleChange}
          placeholder="e.g. Thank you for shopping with us"
          disabled={saving}
          className={inputClass}
        />
      </div>
    </div>
  );
}
