import { useNavigate, Link } from 'react-router-dom';
import PageHeader from '@/components/layout/PageHeader';
import SectionCard from '@/components/layout/SectionCard';
import RefreshButton from '@/components/ui/RefreshButton';
import SummaryCard from '@/components/ui/SummaryCard';
import ErrorAlert from '@/components/ui/ErrorAlert';
import Can from '@/components/ui/Can';
import ProductsFilters from '@/features/products/components/ProductsFilters';
import ProductsTable from '@/features/products/components/ProductsTable';
import useProducts from '@/features/products/hooks/useProducts';

export default function Products() {
  const navigate = useNavigate();
  const {
    loading, refreshing, error,
    page, setPage, totalPages, total,
    searchTerm, selectedCategory, stockFilter,
    totalProducts, lowStock, categoriesCount, categories, products,
    setSearchTerm, setSelectedCategory, setStockFilter,
    minPrice, maxPrice, setMinPrice, setMaxPrice,
    handleRefresh, deleteProduct, clearFilters, lowStockThreshold,
  } = useProducts();

  return (
    <div className="space-y-3">
      <PageHeader
        title="Products"
        subtitle="Manage your inventory"
        actionNode={
          <Can permission="products.create">
            <button onClick={() => navigate('/add-product')}
              className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition">
              + Add Product
            </button>
          </Can>
        }
        rightNode={
          <div className="flex items-center gap-2">
            <RefreshButton onClick={handleRefresh} loading={refreshing} />
            <Can permission="products.barcode">
              <Link to="/barcode-stickers"
                className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50">
                Print Stickers
              </Link>
            </Can>
          </div>
        }
      />
      <ErrorAlert message={error} onRetry={handleRefresh} />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <SummaryCard title="Total Products" value={totalProducts} icon="Package"       subtitle="All items in inventory"                        tone="primary" compact />
        <SummaryCard title="Low Stock"      value={lowStock}      icon="AlertTriangle" subtitle={lowStock > 0 ? `Below ${lowStockThreshold} units` : 'Stock healthy'} tone={lowStock > 0 ? 'red' : 'default'} compact />
        <SummaryCard title="Filtered"       value={total}         icon="Filter"        subtitle="Matching products" compact />
        <SummaryCard title="Categories"     value={categoriesCount} icon="Tag"         subtitle="Product categories" compact />
      </div>

      <SectionCard title="Products List"
        rightNode={refreshing && (
          <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-600 animate-pulse">
            Updating...
          </span>
        )}>
        <div className="space-y-4">
          <ProductsFilters
            searchTerm={searchTerm} selectedCategory={selectedCategory} stockFilter={stockFilter}
            categories={categories} setSearchTerm={setSearchTerm} setSelectedCategory={setSelectedCategory}
            setStockFilter={setStockFilter} minPrice={minPrice} maxPrice={maxPrice}
            setMinPrice={setMinPrice} setMaxPrice={setMaxPrice} clearFilters={clearFilters}
            filteredProducts={total} totalProducts={totalProducts}
          />
          <ProductsTable
            products={products} loading={loading}
            lowStockThreshold={lowStockThreshold}
            onEdit={id => navigate(`/edit-product/${id}`)}
            onDelete={deleteProduct}
          />
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
              <p className="text-xs text-gray-500">Page {page} of {totalPages} — {total} products</p>
              <div className="flex items-center gap-1">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                  className="px-3 py-1.5 text-xs rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition">
                  ← Prev
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
                  .reduce((acc, p, idx, arr) => {
                    if (idx > 0 && p - arr[idx - 1] > 1) acc.push('...');
                    acc.push(p); return acc;
                  }, [])
                  .map((p, idx) => p === '...'
                    ? <span key={`dots-${idx}`} className="px-2 text-xs text-gray-400">...</span>
                    : <button key={p} onClick={() => setPage(p)}
                        className={`px-3 py-1.5 text-xs rounded-lg border transition ${page === p ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                        {p}
                      </button>
                  )}
                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                  className="px-3 py-1.5 text-xs rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition">
                  Next →
                </button>
              </div>
            </div>
          )}
        </div>
      </SectionCard>
    </div>
  );
}
