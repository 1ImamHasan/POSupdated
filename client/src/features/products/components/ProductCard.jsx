import ProductStatusBadge from './ProductStatusBadge';
import Can from '@/components/ui/Can';

export default function ProductCard({ products, lowStockThreshold, onEdit, onDelete }) {
  return (
    <>
      <div className="space-y-3 lg:hidden">
        {products.map(product => {
          const isLowStock = Number(product.stock) <= lowStockThreshold;
          return (
            <div
              key={product._id}
              onClick={() => onEdit(product._id)}
              className="cursor-pointer rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:border-blue-200 hover:shadow-md active:scale-[0.99]"
            >
              <div className="flex items-start justify-between gap-2 border-b pb-2 mb-3">
                <div>
                  <h4 className="font-semibold text-gray-800">{product.name}</h4>
                  <p className="text-xs text-gray-500">{product.category || '-'}</p>
                </div>
                <ProductStatusBadge isLowStock={isLowStock} />
              </div>

              <div className="grid grid-cols-2 gap-y-2 text-sm">
                <Can permission="products.view_buying_price">
                  <>
                    <span className="text-gray-500">Purchase:</span>
                    <span className="text-right font-medium">৳ {product.purchasePrice}</span>
                  </>
                </Can>
                <span className="text-gray-500">Sale Price:</span>
                <span className="text-right font-medium">৳ {product.salePrice}</span>
                <span className="text-gray-500">Stock:</span>
                <span className="text-right font-medium">{product.stock} {product.unit || ''}</span>
              </div>

              <Can permission="products.delete">
                <div className="mt-3" onClick={e => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => onDelete(product._id)}
                    className="rounded-xl border border-red-200 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 active:scale-[0.98]"
                  >
                    Delete
                  </button>
                </div>
              </Can>
            </div>
          );
        })}
      </div>
    </>
  );
}
