import { Link, useNavigate } from 'react-router-dom';
import { SearchX } from 'lucide-react';
import usePageTitle from '@/hooks/usePageTitle';

export default function NotFound() {
  const navigate = useNavigate();
  usePageTitle('Page Not Found');

  return (
    <div className="relative min-h-screen flex items-center justify-center px-6 overflow-hidden bg-white">
      {/* ISS-076: Decorative background number marked aria-hidden */}
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[8rem] sm:text-[12rem] md:text-[16rem] font-black select-none leading-none text-slate-100 tracking-tighter"
      >
        404
      </div>

      <div className="relative z-10 text-center max-w-md">
        <div className="mx-auto mb-6 w-16 h-16 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center">
          <SearchX size={28} className="text-slate-400" aria-hidden="true" />
        </div>

        <p className="text-xs font-semibold tracking-widest text-slate-500 uppercase mb-2">
          Error 404
        </p>

        {/* ISS-076: Primary h1 is the descriptive page title */}
        <h1 className="text-3xl font-bold text-slate-900 mb-3 leading-tight">
          Page not found
        </h1>

        <p className="text-sm text-slate-600 leading-relaxed mb-8">
          The page you're looking for doesn't exist or may have been moved. Head
          back to the dashboard to continue.
        </p>

        <div className="flex items-center justify-center gap-3 flex-wrap">
          <Link
            to="/"
            className="px-6 py-2.5 bg-slate-900 text-white text-sm font-semibold rounded-lg hover:opacity-90 transition active:scale-95 cursor-pointer"
          >
            Go to dashboard
          </Link>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-6 py-2.5 bg-transparent text-slate-600 text-sm font-semibold rounded-lg border border-slate-200 hover:bg-slate-50 transition active:scale-95 cursor-pointer"
          >
            Go back
          </button>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-100 flex items-center justify-center gap-6">
          <Link
            to="/"
            className="text-xs text-slate-500 hover:text-slate-700 transition"
          >
            Home
          </Link>
          <span className="text-slate-300">·</span>
          <Link
            to="/sales"
            className="text-xs text-slate-500 hover:text-slate-700 transition"
          >
            Sales
          </Link>
          <span className="text-slate-300">·</span>
          <Link
            to="/products"
            className="text-xs text-slate-500 hover:text-slate-700 transition"
          >
            Products
          </Link>
        </div>
      </div>
    </div>
  );
}
