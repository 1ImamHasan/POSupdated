import { Package, User, Receipt, Search, X } from 'lucide-react';
import { useRef, useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import useGlobalSearch from '@/hooks/useGlobalSearch';

export default function GlobalSearch({ autoFocus = false, onClose }) {
  const { query, setQuery, results, loading, open, setOpen, totalResults, clearSearch } =
    useGlobalSearch();
  const navigate     = useNavigate();
  const containerRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    function handleClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target))
        setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [setOpen]);

  // Reset active index when query or results change
  useEffect(() => {
    setActiveIndex(-1);
  }, [query, results]);

  function go(path) {
    clearSearch();
    onClose?.();
    navigate(path);
  }

  function goCustomer(id) {
    go(`/customers/${id}`);
  }

  // ISS-073: Flat item list for arrow key navigation
  const flatItems = useMemo(() => {
    const list = [];
    results.products.forEach(p => {
      list.push({
        id: `prod-${p._id}`,
        type: 'product',
        title: p.name,
        subtitle: `${p.category} | Stock: ${p.stock}`,
        action: () => go(`/products?search=${encodeURIComponent(p.name)}`),
      });
    });
    results.customers.forEach(c => {
      list.push({
        id: `cust-${c._id}`,
        type: 'customer',
        title: c.name,
        subtitle: `${c.phone || ''} | ${c.customerId || ''}`,
        action: () => goCustomer(c._id),
      });
    });
    results.sales.forEach(s => {
      list.push({
        id: `sale-${s._id}`,
        type: 'sale',
        title: s.customerName || 'Walk-in',
        subtitle: `#${s._id.slice(-6).toUpperCase()} | ${s.paymentStatus}`,
        action: () => go(`/invoice/${s._id}`),
      });
    });
    return list;
  }, [results]);

  function handleKeyDown(e) {
    if (e.key === 'Escape') {
      setOpen(false);
      onClose?.();
      return;
    }

    if (!open || flatItems.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(prev => (prev + 1 < flatItems.length ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(prev => (prev > 0 ? prev - 1 : flatItems.length - 1));
    } else if (e.key === 'Enter') {
      if (activeIndex >= 0 && flatItems[activeIndex]) {
        e.preventDefault();
        flatItems[activeIndex].action();
      }
    }
  }

  let currentIndex = 0;

  return (
    <div ref={containerRef} className="relative w-full" onKeyDown={handleKeyDown}>
      <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 shadow-sm focus-within:ring-2 focus-within:ring-blue-500">
        {loading ? (
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" aria-hidden="true" />
        ) : (
          <Search size={16} className="text-gray-500" aria-hidden="true" />
        )}
        <input
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-controls="global-search-results"
          aria-label="Search products, customers, and invoices"
          aria-activedescendant={activeIndex >= 0 && flatItems[activeIndex] ? flatItems[activeIndex].id : undefined}
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search products, customers..."
          autoFocus={autoFocus}
          className="flex-1 bg-transparent text-sm text-gray-800 outline-none placeholder-gray-500"
        />
        {query && (
          <button
            type="button"
            onClick={clearSearch}
            aria-label="Clear search input"
            className="text-gray-500 hover:text-gray-700 p-0.5 rounded cursor-pointer"
          >
            <X size={16} aria-hidden="true" />
          </button>
        )}
      </div>

      {open && (
        <div
          id="global-search-results"
          role="listbox"
          aria-label="Search suggestions"
          className="absolute left-0 right-0 top-full z-50 mt-2 max-h-80 overflow-y-auto rounded-2xl border border-gray-200 bg-white shadow-lg"
        >
          {totalResults === 0 && !loading ? (
            <p className="px-4 py-6 text-center text-sm text-gray-500">No results found</p>
          ) : (
            <>
              {results.products.length > 0 && (
                <div>
                  <p className="px-4 pt-3 pb-1 text-xs font-semibold uppercase tracking-wider text-gray-500">Products</p>
                  {results.products.map(p => {
                    const itemIdx = currentIndex++;
                    const isSelected = activeIndex === itemIdx;
                    return (
                      <button
                        key={p._id}
                        id={`prod-${p._id}`}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => go(`/products?search=${encodeURIComponent(p.name)}`)}
                        className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors cursor-pointer ${
                          isSelected ? 'bg-blue-50 text-blue-900' : 'hover:bg-gray-50'
                        }`}
                      >
                        <Package size={16} className={isSelected ? 'text-blue-600' : 'text-gray-500'} aria-hidden="true" />
                        <div>
                          <p className="text-sm font-medium text-gray-900">{p.name}</p>
                          <p className="text-xs text-gray-600">{p.category} | Stock: {p.stock}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {results.customers.length > 0 && (
                <div>
                  <p className="px-4 pt-3 pb-1 text-xs font-semibold uppercase tracking-wider text-gray-500">Customers</p>
                  {results.customers.map(c => {
                    const itemIdx = currentIndex++;
                    const isSelected = activeIndex === itemIdx;
                    return (
                      <button
                        key={c._id}
                        id={`cust-${c._id}`}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => goCustomer(c._id)}
                        className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors cursor-pointer ${
                          isSelected ? 'bg-blue-50 text-blue-900' : 'hover:bg-gray-50'
                        }`}
                      >
                        <User size={16} className={isSelected ? 'text-blue-600' : 'text-gray-500'} aria-hidden="true" />
                        <div>
                          <p className="text-sm font-medium text-gray-900">{c.name}</p>
                          <p className="text-xs text-gray-600">{c.phone} | {c.customerId}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {results.sales.length > 0 && (
                <div>
                  <p className="px-4 pt-3 pb-1 text-xs font-semibold uppercase tracking-wider text-gray-500">Invoices</p>
                  {results.sales.map(s => {
                    const itemIdx = currentIndex++;
                    const isSelected = activeIndex === itemIdx;
                    return (
                      <button
                        key={s._id}
                        id={`sale-${s._id}`}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => go(`/invoice/${s._id}`)}
                        className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors cursor-pointer ${
                          isSelected ? 'bg-blue-50 text-blue-900' : 'hover:bg-gray-50'
                        }`}
                      >
                        <Receipt size={16} className={isSelected ? 'text-blue-600' : 'text-gray-500'} aria-hidden="true" />
                        <div>
                          <p className="text-sm font-medium text-gray-900">{s.customerName || 'Walk-in'}</p>
                          <p className="text-xs text-gray-600">#{s._id.slice(-6).toUpperCase()} | {s.paymentStatus}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
