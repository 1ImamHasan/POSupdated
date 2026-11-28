import { input } from '@/services/theme';
import CustomerCombobox from './CustomerCombobox';
export default function SaleCustomerForm({
  customers,
  selectedCustomerId,
  setSelectedCustomerId,
  walkInName,
  setWalkInName,
  paymentMethod,
  setPaymentMethod,
  paidAmount,
  setPaidAmount,
  selectedCustomer,
  cartTotal,
}) {
  const inputClass = input;

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-3">
      <h4 className="mb-3 text-sm font-semibold text-gray-800">Sale Info</h4>

      <div className="space-y-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">
            Customer
          </label>
          <CustomerCombobox
            customers={customers}
            selectedCustomerId={selectedCustomerId}
            setSelectedCustomerId={setSelectedCustomerId}
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">
            Walk-in Name
          </label>
          <input
            type="text"
            value={walkInName}
            onChange={e => setWalkInName(e.target.value)}
            placeholder="Customer name"
            disabled={!!selectedCustomerId}
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600">
              Payment
            </label>
            <select
              value={paymentMethod}
              onChange={e => setPaymentMethod(e.target.value)}
              className={inputClass}
            >
              <option value="Cash">Cash</option>
              <option value="Bkash">Bkash</option>
              <option value="Nagad">Nagad</option>
              <option value="Card">Card</option>
              <option value="Bank">Bank</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600">
              Paid Amount
            </label>
            <input
              type="number"
              min="0"
              value={paidAmount}
              onChange={e => setPaidAmount(e.target.value)}
              placeholder="0"
              className={inputClass}
            />
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setPaidAmount(cartTotal)}
            className="flex-1 rounded-xl border border-green-200 bg-green-50 py-1.5 text-xs font-medium text-green-700 transition hover:bg-green-100 active:scale-[0.98]"
          >
            Full
          </button>
          <button
            type="button"
            onClick={() => setPaidAmount(Math.floor(cartTotal / 2))}
            className="flex-1 rounded-xl border border-yellow-200 bg-yellow-50 py-1.5 text-xs font-medium text-yellow-700 transition hover:bg-yellow-100 active:scale-[0.98]"
          >
            Half
          </button>
          <button
            type="button"
            onClick={() => setPaidAmount(0)}
            className="flex-1 rounded-xl border border-red-200 bg-red-50 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-100 active:scale-[0.98]"
          >
            Due
          </button>
        </div>

        {selectedCustomer && (
          <div className="rounded-xl bg-blue-50 px-3 py-2 text-xs text-gray-700">
            <span className="font-semibold">{selectedCustomer.name}</span>
            <span className="mx-1.5 text-gray-400">|</span>
            <span>{selectedCustomer.phone}</span>
            <span className="mx-1.5 text-gray-400">|</span>
            <span className="text-gray-500">{selectedCustomer.customerId}</span>
          </div>
        )}
      </div>
    </div>
  );
}
