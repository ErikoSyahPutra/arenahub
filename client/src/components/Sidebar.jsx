'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { LayoutDashboard, Building2, CalendarDays, Map, LogOut, LayoutTemplate, Box, X } from 'lucide-react';

const adminLinks = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/tenants', label: 'Tenant', icon: Building2 },
];

const tenantLinks = [
  { href: '/tenant', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/tenant/fields', label: 'Lapangan', icon: Map },
  { href: '/tenant/equipments', label: 'Peralatan', icon: Box },
  { href: '/tenant/bookings', label: 'Booking', icon: CalendarDays },
  { href: '/tenant/website', label: 'Website', icon: LayoutTemplate },
];

export default function Sidebar({ mobileOpen, onClose }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const links = user?.role === 'MEGA_ADMIN' ? adminLinks : tenantLinks;

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const sidebarContent = (
    <>
      <div className="flex h-16 items-center justify-between border-b border-gray-100 px-6">
        <Link href="/" className="flex items-center gap-2 text-xl font-extrabold transition-all hover:opacity-95">
          <svg className="h-6 w-6 text-emerald-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <path strokeLinecap="round" d="M12 3v18M3 12h18M12 12a3 3 0 100-6 3 3 0 000 6z" />
          </svg>
          <span className="tracking-tight text-gray-900">Arena<span className="text-emerald-600">Hub</span></span>
        </Link>
        {/* Close button only on mobile */}
        <button onClick={onClose} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700 md:hidden">
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-700">
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div>
            <p className="text-sm font-bold text-gray-900">{user?.name}</p>
            <p className="text-xs font-medium text-gray-500">{user?.role === 'MEGA_ADMIN' ? 'Platform Admin' : 'Tenant Owner'}</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 space-y-1 px-4 py-2">
        {links.map((link) => {
          const active = pathname === link.href;
          const Icon = link.icon;
          return (
            <Link key={link.href} href={link.href} onClick={onClose} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-200 ${active ? 'bg-emerald-50 text-emerald-700 shadow-sm shadow-emerald-500/10' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}>
              <Icon className={`h-5 w-5 ${active ? 'text-emerald-600' : 'text-gray-400'}`} />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-gray-100 p-4">
        <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-gray-600 transition-colors hover:bg-red-50 hover:text-red-700">
          <LogOut className="h-5 w-5 text-gray-400" />
          <span>Keluar</span>
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex min-h-screen w-64 flex-col border-r border-gray-200 bg-white">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} aria-label="Close sidebar" />
          <aside className="absolute left-0 top-0 flex h-full w-72 flex-col bg-white shadow-2xl animate-fade-in-up" style={{ animationDuration: '0.3s' }}>
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
