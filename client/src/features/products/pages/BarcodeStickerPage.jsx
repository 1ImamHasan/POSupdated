import Button from '@/components/ui/Button';
import { useEffect, useState } from 'react';
import PageHeader from '@/components/layout/PageHeader';
import SectionCard from '@/components/layout/SectionCard';
import { getAllProducts } from '@/features/products/api/productsApi';
import BarcodeStickers from '@/features/products/components/BarcodeStickers';

export default function BarcodeStickerPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState({});
  const [quantities, setQuantities] = useState({});

  useEffect(() => {
    getAllProducts()
      .then(data => {
        setProducts(data);
        const initQty = {};
        data.forEach(p => (initQty[p._id] = 1));
        setQuantities(initQty);
      })
      .finally(() => setLoading(false));
  }, []);

  function toggleSelect(id) {
    setSelected(prev => ({ ...prev, [id]: !prev[id] }));
  }

  function selectAll() {
    const all = {};
    products.forEach(p => (all[p._id] = true));
    setSelected(all);
  }

  function clearAll() {
    setSelected({});
  }

  function handleQty(id, val) {
    setQuantities(prev => ({ ...prev, [id]: Math.max(1, Number(val)) }));
  }

  const selectedProducts = products.filter(p => selected[p._id]);
  const totalStickers = selectedProducts.reduce(
    (s, p) => s + (quantities[p._id] || 1),
    0
  );

  function handlePrint() {
    const prev = document.title;
    document.title = `Barcode-Stickers-${new Date().toISOString().slice(0, 10)}`;
    window.print();
    document.title = prev;
  }

  if (loading) {
    return (
      <div className="space-y-3 animate-pulse">
        <div className="h-20 bg-white border border-gray-100 rounded-2xl w-full" />
        <div className="h-96 bg-white border border-gray-100 rounded-2xl w-full" />
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="no-print space-y-3 mb-3">
        <PageHeader
          title="Barcode Sticker Print"
          subtitle="Print product barcodes"
          actionText="Back to Products"
          actionTo="/products"
        />

        {/* Product Selection */}
        <SectionCard title="Select Products">
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                onClick={selectAll}
                variant="primary"
                size="sm"
              >
                Select All
              </Button>
              <Button
                type="button"
                onClick={clearAll}
                variant="ghost"
                size="sm"
              >
                Clear All
              </Button>
              {selectedProducts.length > 0 && (
                <Button type="button" onClick={handlePrint} variant="success">
                  Print {totalStickers} Sticker(s)
                </Button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-3">
              {products.map(product => (
                <div
                  key={product._id}
                  onClick={() => toggleSelect(product._id)}
                  className={`cursor-pointer rounded-xl border p-3 transition-all ${
                    selected[product._id]
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={!!selected[product._id]}
                        onChange={() => toggleSelect(product._id)}
                        onClick={e => e.stopPropagation()}
                        aria-label={`Select ${product.name} for barcode printing`}
                        className="rounded"
                      />
                      <div>
                        <p className="text-sm font-medium text-gray-800">
                          {product.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {product.barcode || 'No barcode'}
                        </p>
                      </div>
                    </div>
                    {selected[product._id] && (
                      <div
                        className="flex items-center gap-1"
                        onClick={e => e.stopPropagation()}
                      >
                        <label htmlFor={`qty-${product._id}`} className="text-xs text-gray-500">
                          Qty:
                        </label>
                        <input
                          id={`qty-${product._id}`}
                          type="number"
                          min="1"
                          max="100"
                          value={quantities[product._id] || 1}
                          onChange={e => handleQty(product._id, e.target.value)}
                          className="w-14 rounded-xl border border-gray-200 px-2 py-1 text-sm outline-none focus:border-blue-500"
                        />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </SectionCard>

        {selectedProducts.length > 0 && (
          <div className="flex items-center justify-between px-1">
            <p className="text-sm font-semibold text-gray-700">
              Preview — {totalStickers} sticker(s)
            </p>
            <Button type="button" onClick={handlePrint} variant="success">
              Print / Save PDF
            </Button>
          </div>
        )}
      </div>

      {/* ISS-088: Sticker Area cleanly styled with CSS classes and print.css */}
      {selectedProducts.length > 0 && (
        <div className="sticker-area flex flex-wrap gap-2 p-3 bg-white rounded-xl border border-gray-100 shadow-sm print:shadow-none print:border-none print:p-1">
          {selectedProducts.map(product => (
            <BarcodeStickers
              key={product._id}
              product={product}
              qty={quantities[product._id] || 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}
