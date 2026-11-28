import { ShoppingCart } from 'lucide-react';
import { useToast } from '@/context/ToastContext';

export default function CartList({
  cartItems,
  handleRemoveCartItem,
  handleUpdateQuantity,
  cartTotal,
  highlightedProductId,
}) {
  const toast = useToast();

  function tryUpdateQty(productId, newQty, stock, productName) {
    if (newQty > stock) {
      toast.warning(`Only ${stock} unit(s) available for ${productName || 'this item'}`);
      return;
    }
    handleUpdateQuantity(productId, newQty);
  }

  return (
    <div className="flex min-h-0 flex-col rounded-xl border border-gray-200 bg-white">
      <div className="flex items-center justify-between border-b border-gray-100 px-3 py-2.5">
        <h4 className="text-sm font-semibold text-gray-800">Cart Items</h4>
        <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-600">
          {cartItems.length} item{cartItems.length !== 1 ? 's' : ''}
        </span>
      </div>

      {cartItems.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 py-10 text-gray-400">
          <ShoppingCart size={40} className="text-gray-200" aria-hidden="true" />
          <p className="text-sm font-semibold text-gray-600">Cart is empty</p>
          <p className="text-xs text-gray-500">
            Select a product and click Add to Cart
          </p>
        </div>
      ) : (
        <>
          {/* Mobile view */}
          <div className="lg:hidden divide-y divide-gray-100">
            {cartItems.map(item => (
              <div
                key={item.productId}
                className={`px-3 py-2.5 transition-colors duration-700 ${
                  item.productId === highlightedProductId ? 'bg-green-50' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium text-gray-800">
                      {item.productName}
                    </p>
                    <p className="text-xs text-gray-500">
                      ৳ {item.unitPrice} / {item.unit || 'pcs'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveCartItem(item.productId)}
                    aria-label={`Remove ${item.productName} from cart`}
                    className="rounded-xl border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50 active:scale-[0.98] cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {/* ISS-072: Enlarge touch target to min 36px and provide accessible labels */}
                    <button
                      type="button"
                      onClick={() =>
                        tryUpdateQty(
                          item.productId,
                          item.quantity - 1,
                          item.stock,
                          item.productName
                        )
                      }
                      disabled={item.quantity <= 1}
                      aria-label={`Decrease quantity of ${item.productName}`}
                      className="min-h-[36px] min-w-[36px] h-9 w-9 rounded-xl border border-gray-300 text-sm font-bold text-gray-700 transition hover:bg-gray-50 disabled:opacity-40 flex items-center justify-center cursor-pointer"
                    >
                      −
                    </button>
                    <span className="w-8 text-center text-sm font-semibold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        tryUpdateQty(
                          item.productId,
                          item.quantity + 1,
                          item.stock,
                          item.productName
                        )
                      }
                      disabled={item.quantity >= item.stock}
                      aria-label={`Increase quantity of ${item.productName}`}
                      className="min-h-[36px] min-w-[36px] h-9 w-9 rounded-xl border border-gray-300 text-sm font-bold text-gray-700 transition hover:bg-gray-50 disabled:opacity-40 flex items-center justify-center cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                  <p className="text-sm font-bold text-gray-800">
                    ৳ {item.lineTotal}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop view */}
          <div className="hidden lg:block min-h-0 flex-1 overflow-auto">
            <table className="w-full min-w-[480px] text-sm">
              <thead className="sticky top-0 bg-gray-50 text-left text-xs font-semibold text-gray-600">
                <tr>
                  <th scope="col" className="px-3 py-2">Product</th>
                  <th scope="col" className="px-3 py-2">Qty</th>
                  <th scope="col" className="px-3 py-2">Unit</th>
                  <th scope="col" className="px-3 py-2">Price</th>
                  <th scope="col" className="px-3 py-2">Subtotal</th>
                  <th scope="col" className="px-3 py-2"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {cartItems.map(item => (
                  <tr
                    key={item.productId}
                    className={`text-gray-700 transition-colors duration-700 ${
                      item.productId === highlightedProductId
                        ? 'bg-green-50'
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    <td className="px-3 py-2 font-medium text-gray-800">
                      {item.productName}
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            tryUpdateQty(
                              item.productId,
                              item.quantity - 1,
                              item.stock,
                              item.productName
                            )
                          }
                          disabled={item.quantity <= 1}
                          aria-label={`Decrease quantity of ${item.productName}`}
                          className="min-h-[32px] min-w-[32px] h-8 w-8 rounded border border-gray-300 text-xs font-bold text-gray-700 transition hover:bg-gray-50 disabled:opacity-40 flex items-center justify-center cursor-pointer"
                        >
                          −
                        </button>
                        <span className="w-7 text-center font-semibold text-gray-800">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            tryUpdateQty(
                              item.productId,
                              item.quantity + 1,
                              item.stock,
                              item.productName
                            )
                          }
                          disabled={item.quantity >= item.stock}
                          aria-label={`Increase quantity of ${item.productName}`}
                          className="min-h-[32px] min-w-[32px] h-8 w-8 rounded border border-gray-300 text-xs font-bold text-gray-700 transition hover:bg-gray-50 disabled:opacity-40 flex items-center justify-center cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="px-3 py-2 text-gray-600">
                      {item.unit || '-'}
                    </td>
                    <td className="px-3 py-2 text-gray-800">৳ {item.unitPrice}</td>
                    <td className="px-3 py-2 font-semibold text-gray-900">
                      ৳ {item.lineTotal}
                    </td>
                    <td className="px-3 py-2">
                      <button
                        type="button"
                        onClick={() => handleRemoveCartItem(item.productId)}
                        aria-label={`Remove ${item.productName} from cart`}
                        className="rounded-xl border border-red-200 px-2.5 py-1 text-xs font-medium text-red-600 transition hover:bg-red-50 active:scale-[0.98] cursor-pointer"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Total */}
          <div className="border-t border-gray-100 px-3 py-2.5 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-600">
              Total
            </span>
            <span className="text-base font-bold text-gray-900">
              ৳ {cartTotal}
            </span>
          </div>
        </>
      )}
    </div>
  );
}
