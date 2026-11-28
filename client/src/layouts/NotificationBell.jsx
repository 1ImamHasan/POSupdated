import { Link } from 'react-router-dom';
import { Bell, AlertTriangle, CreditCard } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export default function NotificationBell({ lowStock = 0, totalDue = 0 }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const count = (lowStock > 0 ? 1 : 0) + (totalDue > 0 ? 1 : 0);

  useEffect(() => {
    if (!open) return;
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(p => !p)}
        className="relative p-2 rounded-xl text-gray-500 hover:bg-white transition-colors"
      >
        <Bell size={20} />
        {count > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
            {count}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-64 rounded-2xl border border-gray-200 bg-white shadow-lg z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100">
            <p className="text-sm font-bold text-gray-800">Notifications</p>
            <p className="text-[10px] text-gray-400">{count} alert{count !== 1 ? 's' : ''}</p>
          </div>
          <div className="p-2 space-y-1">
            {count === 0 && (
              <p className="text-center text-xs text-gray-400 py-4">All clear! No alerts.</p>
            )}
            {lowStock > 0 && (
              <Link to="/products" onClick={() => setOpen(false)}
                className="flex items-start gap-3 rounded-xl px-3 py-2.5 hover:bg-amber-50 transition-colors">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
                  <AlertTriangle size={16} />
                </span>
                <div>
                  <p className="text-xs font-semibold text-gray-800">Low Stock Alert</p>
                  <p className="text-[10px] text-gray-500">{lowStock} product{lowStock !== 1 ? 's' : ''} need restocking</p>
                </div>
              </Link>
            )}
            {totalDue > 0 && (
              <Link to="/customer-due-report" onClick={() => setOpen(false)}
                className="flex items-start gap-3 rounded-xl px-3 py-2.5 hover:bg-rose-50 transition-colors">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-rose-100 text-rose-600">
                  <CreditCard size={16} />
                </span>
                <div>
                  <p className="text-xs font-semibold text-gray-800">Pending Dues</p>
                  <p className="text-[10px] text-gray-500">Outstanding payments need collection</p>
                </div>
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
