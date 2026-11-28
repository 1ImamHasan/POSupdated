import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '@/layouts/Sidebar';
import Topbar from '@/layouts/Topbar';
import { useDashboardDataContext } from '@/context/DashboardDataContext';

export default function DashboardLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { data } = useDashboardDataContext();

  const lowStock = data?.overall?.lowStock ?? 0;
  const totalDue = data?.overall?.totalDue ?? 0;

  return (
    <div className="min-h-screen bg-gray-100 flex overflow-x-hidden">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-30 md:hidden transition-all duration-300"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* ISS-060: Replaced rigid h-screen with min-h-screen and min-h-dvh for dynamic mobile viewports */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen min-h-dvh overflow-y-auto">
        <Topbar
          onMenuClick={() => setIsSidebarOpen(true)}
          lowStock={lowStock}
          totalDue={totalDue}
        />

        <main className="p-4 sm:p-6 lg:p-8 flex-1 bg-gray-50/50">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>

        <footer className="py-4 px-6 text-center text-xs text-gray-500 border-t border-gray-200 bg-white">
          &copy; {new Date().getFullYear()} Barakah Enterprises. All rights reserved.
        </footer>
      </div>
    </div>
  );
}
