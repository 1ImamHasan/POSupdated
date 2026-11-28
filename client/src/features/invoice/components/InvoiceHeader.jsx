import { getLogoUrl } from '@/features/logo/utils/logoUtils';

export default function InvoiceHeader({
  shopSettings,
  invoiceNumber,
  formattedDate,
}) {
  const s = shopSettings || {};

  return (
    <div className="flex flex-col gap-6 border-b border-gray-200 pb-6 sm:flex-row sm:items-start sm:justify-between">
      {/* LEFT SIDE */}
      <div className="flex items-center gap-4">
        {s.logoUrl && (
          <img
            src={getLogoUrl(s.logoUrl)}
            alt="Shop Logo"
            className="h-16 w-16 rounded-xl object-contain border border-gray-100"
          />
        )}
        <div>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            {s.shopName || 'My Shop'}
          </h1>
          {s.shopAddress && (
            <p className="mt-1 text-sm text-gray-500">{s.shopAddress}</p>
          )}
          {s.shopPhone && (
            <p className="text-sm text-gray-500">{s.shopPhone}</p>
          )}
          {s.shopTagline && (
            <p className="mt-1 text-sm italic text-gray-400">{s.shopTagline}</p>
          )}
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className="sm:text-right">
        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
          Sales Invoice
        </p>
        <p className="mt-1 text-xl font-bold text-gray-900 sm:text-2xl">
          {invoiceNumber || '—'}
        </p>
        <p className="mt-2 text-sm text-gray-500">{formattedDate || '—'}</p>
      </div>
    </div>
  );
}
