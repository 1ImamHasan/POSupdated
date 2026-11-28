import Button from '@/components/ui/Button';
export default function EditItemRow({
  item,
  index,
  products,
  formatCurrency,
  onItemChange,
  onRemove,
}) {
  const selectedProduct = products.find(p => p._id === item.product) || null;

  return (
    <div className="grid grid-cols-1 gap-3 rounded-xl border border-gray-200 p-4 md:grid-cols-12">
      <div className="md:col-span-5">
        <label className="mb-1 block text-sm font-medium text-gray-700">
          Product
        </label>
        <select
          value={item.product}
          onChange={e => onItemChange(index, 'product', e.target.value)}
          className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
        >
          <option value="">Select product</option>
          {products.map(product => (
            <option key={product._id} value={product._id}>
              {product.name} ({product.stock} {product.unit})
            </option>
          ))}
        </select>
      </div>

      <div className="md:col-span-2">
        <label className="mb-1 block text-sm font-medium text-gray-700">
          Qty
        </label>
        <input
          type="number"
          min="1"
          value={item.quantity}
          onChange={e => onItemChange(index, 'quantity', e.target.value)}
          className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
        />
      </div>

      <div className="md:col-span-3">
        <label className="mb-1 block text-sm font-medium text-gray-700">
          Unit Price
        </label>
        <input
          type="text"
          readOnly
          value={
            selectedProduct
              ? formatCurrency(selectedProduct.salePrice)
              : formatCurrency(item.unitPrice)
          }
          className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 outline-none"
        />
      </div>

      <div className="md:col-span-2 flex items-end">
        <Button
          type="button"
          onClick={() => onRemove(index)}
          variant="danger"
          size="lg"
          className="w-full"
        >
          Remove
        </Button>
      </div>
    </div>
  );
}
