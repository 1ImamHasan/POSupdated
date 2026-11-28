import DataTable, { Td } from '@/components/ui/DataTable';
import ProductStatusBadge from './ProductStatusBadge';
import Can from '@/components/ui/Can';

const COLUMNS = ['Name', 'Category', 'Purchase', 'Sale', 'Stock', 'Unit', 'Barcode', 'Status', 'Action'];

export default function ProductsTableDesktop({ products, lowStockThreshold, onEdit, onDelete }) {
  const columns = COLUMNS;

  return (
    <>
      <DataTable columns={columns}>
        {products.map(product => {
          const isLowStock = Number(product.stock) <= lowStockThreshold;
          return (
            <tr
              key={product._id}
              onClick={() => onEdit(product._id)}
              className="cursor-pointer hover:bg-blue-50"
            >
              <Td className="font-medium">{product.name}</Td>
              <Td>{product.category || '-'}</Td>
              <Td>৳ {product.purchasePrice}</Td>
              <Td>৳ {product.salePrice}</Td>
              <Td>{product.stock}</Td>
              <Td>{product.unit || '-'}</Td>
              <Td className="font-mono text-xs">{product.barcode || '-'}</Td>
              <Td><ProductStatusBadge isLowStock={isLowStock} /></Td>
              <Td onClick={e => e.stopPropagation()}>
                <Can permission="products.delete">
                  <button
                    type="button"
                    onClick={() => onDelete(product._id)}
                    className="rounded-xl border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50 active:scale-[0.98]"
                  >
                    Delete
                  </button>
                </Can>
              </Td>
            </tr>
          );
        })}
      </DataTable>
    </>
  );
}
