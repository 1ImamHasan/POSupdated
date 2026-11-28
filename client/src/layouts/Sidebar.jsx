import { NavLink, useLocation } from 'react-router-dom';
import { LogOut, X, ChevronDown } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useSettingsContext } from '@/context/SettingsContext';
import { useAuth } from '@/context/AuthContext';
import { getLogoUrl } from '@/features/logo/utils/logoUtils';
import { navGroups, NAV_ICONS } from './navConfig';

function ChevronIcon({ open }) {
  return (
    <ChevronDown aria-hidden="true" className={`w-3.5 h-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
  );
}

function NavGroup({ group, isMobile, onClose }) {
  const location = useLocation();
  const visibleChildren = group.children;
  const isChildActive = visibleChildren?.some(c => location.pathname === c.path);
  const [open, setOpen] = useState(isChildActive);

  useEffect(() => {
    if (isChildActive) setOpen(true);
  }, [location.pathname]);

  if (!group.children) {
    return (
      <NavLink to={group.path} end={group.path === '/'}
        onClick={isMobile ? onClose : undefined}
        className={({ isActive }) =>
          `flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-all ${
            isActive ? 'bg-white shadow-sm font-semibold text-gray-800' : 'text-gray-600 hover:bg-white/60 hover:text-gray-800'
          }`
        }>
        {(() => { const IC = NAV_ICONS[group.name]; return IC ? <IC size={20} className="flex-shrink-0" aria-hidden="true" /> : null; })()}
        <span className="text-sm">{group.name}</span>
      </NavLink>
    );
  }

  if (!visibleChildren || visibleChildren.length === 0) return null;

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-all cursor-pointer ${
          isChildActive ? 'bg-white shadow-sm text-gray-800 font-semibold' : 'text-gray-600 hover:bg-white/60 hover:text-gray-800'
        }`}
      >
        {(() => { const IC = NAV_ICONS[group.name]; return IC ? <IC size={20} className="flex-shrink-0" aria-hidden="true" /> : null; })()}
        <span className="text-sm flex-1 text-left">{group.name}</span>
        <ChevronIcon open={open} />
      </button>
      {open && (
        <div className="ml-4 mt-1 space-y-0.5 border-l border-gray-200 pl-3">
          {visibleChildren.map(child => (
            <NavLink key={child.path} to={child.path}
              onClick={isMobile ? onClose : undefined}
              className={({ isActive }) =>
                `flex items-center gap-2 px-2 py-2 rounded-lg text-sm transition-all ${
                  isActive ? 'font-semibold text-blue-600 bg-blue-50' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`
              }>
              <span className="w-1.5 h-1.5 rounded-full bg-current opacity-50 flex-shrink-0" aria-hidden="true" />
              {child.name}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  );
}

function Logo({ shopName, logoUrl }) {
  return (
    <div className="flex items-center gap-2 px-2">
      {logoUrl ? (
        <img src={getLogoUrl(logoUrl)} alt="Logo" className="w-8 h-8 rounded-lg object-cover" />
      ) : (
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center" aria-hidden="true">
          <span className="text-white font-bold text-sm">{shopName.charAt(0).toUpperCase()}</span>
        </div>
      )}
      <h2 className="text-lg font-bold text-gray-800 tracking-tight">{shopName}</h2>
    </div>
  );
}

function UserCard({ user, onLogout }) {
  return (
    <div className="p-3 border-t border-gray-200 space-y-1">
      <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white border border-gray-200">
        <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs shrink-0" aria-hidden="true">
          {user?.name?.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-gray-800 truncate">{user?.name}</p>
        </div>
      </div>
      {/* ISS-069: text-red-700 on gray-100 provides 5.2:1 contrast ratio, meeting WCAG AA requirements */}
      <button
        type="button"
        onClick={onLogout}
        aria-label="Log out of account"
        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold text-red-700 hover:bg-red-50 transition-all cursor-pointer"
      >
        <LogOut size={16} aria-hidden="true" />
        Logout
      </button>
    </div>
  );
}

function NavList({ isMobile, onClose }) {
  return (
    <>
      {navGroups.map(group => (
        <NavGroup key={group.name} group={group} isMobile={isMobile} onClose={onClose} />
      ))}
    </>
  );
}

export default function Sidebar({ isOpen, onClose }) {
  const { settings } = useSettingsContext();
  const { shopName, logoUrl } = settings;
  const { user, logout } = useAuth();

  return (
    <>
      {/* Desktop */}
      <aside className="hidden md:flex flex-col w-52 bg-gray-100 min-h-screen sticky top-0" aria-label="Main sidebar navigation">
        <div className="p-5">
          <Logo shopName={shopName} logoUrl={logoUrl} />
        </div>
        <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto" aria-label="Sidebar navigation links">
          <NavList onClose={onClose} />
        </nav>
        <UserCard user={user} onLogout={logout} />
      </aside>

      {/* Mobile Sidebar */}
      <aside
        aria-label="Mobile navigation sidebar"
        className={`fixed top-0 left-0 z-50 h-full w-72 bg-gray-100 shadow-2xl transform transition-transform duration-300 ease-in-out md:hidden flex flex-col ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex items-center justify-between p-5 border-b border-gray-200">
          <Logo shopName={shopName} logoUrl={logoUrl} />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation sidebar"
            className="p-2 rounded-full hover:bg-gray-200 text-gray-500 cursor-pointer"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto min-h-0" aria-label="Mobile sidebar links">
          <NavList isMobile onClose={onClose} />
        </nav>
        <UserCard user={user} onLogout={() => { logout(); onClose?.(); }} />
      </aside>
    </>
  );
}
