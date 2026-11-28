import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useSettingsContext } from '@/context/SettingsContext';
import { getLogoUrl } from '@/features/logo/utils/logoUtils';
import GlobalSearch from '@/components/ui/GlobalSearch';
import NotificationBell from '@/layouts/NotificationBell';
import UserMenu from '@/layouts/UserMenu';
import { ShoppingCart, Menu, X, Search } from 'lucide-react';

export default function Topbar({ onMenuClick, lowStock = 0, totalDue = 0 }) {
  const { settings } = useSettingsContext();
  const { shopName, shopTagline, logoUrl } = settings;

  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <header className="bg-gray-100 px-4 sm:px-6 py-3 sticky top-0 z-20 border-b border-gray-200">

      {/* Mobile Search Overlay */}
      {searchOpen && (
        <div className="absolute inset-x-0 top-0 z-50 flex items-center gap-2 bg-gray-100 px-4 py-3 border-b border-gray-200">
          <div className="flex-1">
            <GlobalSearch autoFocus onClose={() => setSearchOpen(false)} />
          </div>
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Close search"
            className="shrink-0 p-2 rounded-xl text-gray-500 hover:bg-white transition-colors cursor-pointer"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="flex items-center justify-between">

        {/* Left — Hamburger + Branding */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open navigation menu"
            className="md:hidden p-2 -ml-2 rounded-xl text-gray-500 hover:bg-white transition-colors cursor-pointer"
          >
            <Menu size={20} aria-hidden="true" />
          </button>
          <div className="flex items-center gap-2">
            {logoUrl && (
              <img src={getLogoUrl(logoUrl)} alt="Logo"
                className="w-8 h-8 rounded-lg object-cover hidden sm:block" />
            )}
            <div className="flex flex-col">
              {/* ISS-076: Replaced h1 with div to preserve proper single-h1 heading hierarchy for the page title */}
              <div className="text-base sm:text-lg font-bold text-gray-900 tracking-tight leading-none">
                {shopName}
              </div>
              <p className="text-[10px] text-gray-500 hidden sm:block mt-0.5">{shopTagline}</p>
            </div>
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center gap-2 sm:gap-3">

          {/* Desktop Search */}
          <div className="hidden md:block">
            <GlobalSearch />
          </div>

          {/* Mobile Search Button */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Open search"
            className="md:hidden p-2 rounded-xl text-gray-500 hover:bg-white transition-colors cursor-pointer"
          >
            <Search size={20} aria-hidden="true" />
          </button>

          {/* New Sale Button */}
          <Link to="/sales"
            className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors">
            <ShoppingCart className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">New Sale</span>
          </Link>

          {/* Notification Bell */}
          <NotificationBell lowStock={lowStock} totalDue={totalDue} />

          {/* User Menu */}
          <UserMenu />

        </div>
      </div>
    </header>
  );
}
