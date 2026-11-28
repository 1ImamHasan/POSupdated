import { input } from '@/services/theme';
import { ScanLine } from 'lucide-react';
import { lazy, Suspense, useState } from 'react';
const BarcodeScanner = lazy(() => import('@/components/ui/BarcodeScanner'));

const inputClass = input;

const labelClass =
  'mb-1 block text-[11px] font-semibold uppercase tracking-wider text-gray-500';

export default function ProductsFilters({
  searchTerm,
  selectedCategory,
  stockFilter,
  minPrice,
  maxPrice,
  categories,
  setSearchTerm,
  setSelectedCategory,
  setStockFilter,
  setMinPrice,
  setMaxPrice,
  clearFilters,
  filteredProducts,
  totalProducts,
}) {
  const [showScanner, setShowScanner] = useState(false);

  function handleBarcodeScan(code) {
    setSearchTerm(code);
    setShowScanner(false);
  }

  const isFiltered =
    searchTerm ||
    selectedCategory !== 'All' ||
    stockFilter !== 'all' ||
    minPrice ||
    maxPrice;

  return (
    <div className="space-y-3">
      {showScanner && (<Suspense fallback={null}><BarcodeScanner
          onScan={handleBarcodeScan}
          onClose={() => setShowScanner(false)} /></Suspense>)}

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {/* Search + Scan */}
        <div className="sm:col-span-2 lg:col-span-2">
          <label className={labelClass}>Search</label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Name, barcode, or category..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className={inputClass}
            />
            <button
              type="button"
              onClick={() => setShowScanner(true)}
              title="Scan Barcode"
              className="shrink-0 rounded-xl bg-blue-600 px-3 py-2 text-white hover:bg-blue-700 transition"
            >
              <ScanLine size={20} />
            </button>
          </div>
        </div>

        {/* Category */}
        <div>
          <label className={labelClass}>Category</label>
          <select
            value={selectedCategory}
            onChange={e => setSelectedCategory(e.target.value)}
            className={inputClass}
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Stock */}
        <div>
          <label className={labelClass}>Stock</label>
          <select
            value={stockFilter}
            onChange={e => setStockFilter(e.target.value)}
            className={inputClass}
          >
            <option value="all">All Stock</option>
            <option value="instock">In Stock</option>
            <option value="lowstock">Low Stock</option>
            <option value="outofstock">Out of Stock</option>
          </select>
        </div>

        {/* Price Range */}
        <div className="sm:col-span-2 lg:col-span-2">
          <label className={labelClass}>Price Range (৳)</label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              placeholder="Min"
              value={minPrice}
              onChange={e => setMinPrice(e.target.value)}
              min="0"
              className={inputClass}
            />
            <span className="text-gray-400">—</span>
            <input
              type="number"
              placeholder="Max"
              value={maxPrice}
              onChange={e => setMaxPrice(e.target.value)}
              min="0"
              className={inputClass}
            />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-[11px] text-gray-500">
          {filteredProducts} of {totalProducts} products
        </p>
        {isFiltered && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-[11px] font-medium text-blue-600 hover:underline"
          >
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
