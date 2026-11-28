import ProductCard from './ProductCard';
import ProductsTableDesktop from './ProductsTableDesktop';
import { TableLoading, TableEmpty } from '@/components/ui/TableStates';

export default function ProductsTable({
  products,
  loading,
  lowStockThreshold,
  onEdit,
  onDelete,
}) {
  if (loading) return <TableLoading rows={6} cols={5} />;

  if (!products.length)
    return (
      <TableEmpty
        title="No products found"
        subtitle="Try adjusting your filters or add a new product."
      />
    );

  const sharedProps = { products, lowStockThreshold, onEdit, onDelete };

  return (
    <div className="w-full space-y-3">
      <ProductCard {...sharedProps} />
      <ProductsTableDesktop {...sharedProps} />
    </div>
  );
}
