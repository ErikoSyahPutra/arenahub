'use client';

import { usePathname } from 'next/navigation';
import { Search, Bell, Menu } from 'lucide-react';
import { useAuth } from '@/lib/auth';

export default function DashboardHeader({ onMenuClick }) {
  const pathname = usePathname();
  const { user } = useAuth();
  
  const paths = pathname.split('/').filter(Boolean);
  const breadcrumbs = paths.map((path, idx) => {
    const label = path.charAt(0).toUpperCase() + path.slice(1);
    const isLast = idx === paths.length - 1;
    return (
      <span key={path} className="flex items-center text-sm">
        <span className={isLast ? 'font-bold text-gray-900' : 'text-gray-400'}>{label}</span>
        {!isLast && <span className="mx-2 text-gray-300">/</span>}
      </span>
    );
  });

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-gray-100 bg-white/80 px-4 backdrop-blur-md sm:px-8">
      <div className="flex items-center gap-3">
        {/* Mobile menu button */}
        <button onClick={onMenuClick} className="rounded-xl p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700 md:hidden">
          <Menu className="h-5 w-5" />
        </button>
        <div className="hidden items-center gap-2 sm:flex">
          {breadcrumbs.length > 0 ? breadcrumbs : <span className="font-bold text-gray-900">Dashboard</span>}
        </div>
        <span className="font-bold text-gray-900 sm:hidden">Dashboard</span>
      </div>
      
      <div className="flex items-center gap-3">
        <div className="relative hidden lg:block">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input 
            type="text" 
            placeholder="Cari..." 
            className="h-10 w-56 rounded-xl border border-gray-200 bg-gray-50/50 pl-10 pr-4 text-sm outline-none transition-all focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500"
          />
        </div>
        
        <button className="relative flex h-10 w-10 items-center justify-center rounded-xl text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900">
          <Bell className="h-5 w-5" />
          <span className="absolute right-2 top-2 flex h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"></span>
        </button>
        
        <div className="ml-1 flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-green-600 text-sm font-bold text-white shadow-sm shadow-emerald-500/30">
          {user?.name?.charAt(0).toUpperCase() || 'U'}
        </div>
      </div>
    </header>
  );
}
