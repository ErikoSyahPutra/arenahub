'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { apiGetNotifications, apiMarkNotificationRead, apiMarkAllNotificationsRead } from '@/lib/api';

export default function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  const dashboardHref = user?.role === 'MEGA_ADMIN' ? '/admin' : user?.role === 'TENANT_OWNER' ? '/tenant' : '/bookings';

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const fetchNotifications = () => {
    if (!user) return;
    apiGetNotifications()
      .then((res) => {
        setNotifications(res.data.notifications || []);
        setUnreadCount(res.data.unreadCount || 0);
      })
      .catch(() => {});
  };

  useEffect(() => {
    fetchNotifications();
    // Poll every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [user]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setNotifOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const markRead = async (id) => {
    await apiMarkNotificationRead(id);
    fetchNotifications();
  };

  const markAllRead = async () => {
    await apiMarkAllNotificationsRead();
    fetchNotifications();
  };

  const timeAgo = (dateStr) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Baru saja';
    if (mins < 60) return `${mins} menit lalu`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours} jam lalu`;
    return `${Math.floor(hours / 24)} hari lalu`;
  };

  return (
    <nav className="sticky top-0 z-40 border-b border-white/20 glass">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 text-xl font-extrabold text-emerald-600 transition-all hover:opacity-95">
          <svg className="h-6 w-6 text-emerald-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <path strokeLinecap="round" d="M12 3v18M3 12h18M12 12a3 3 0 100-6 3 3 0 000 6z" />
          </svg>
          <span className="tracking-tight text-gray-900">Arena<span className="text-emerald-600">Hub</span></span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden items-center gap-8 md:flex">
          <Link href="/" className="text-sm font-semibold text-gray-600 transition-colors hover:text-emerald-600">Beranda</Link>
          <Link href="/venues" className="text-sm font-semibold text-gray-600 transition-colors hover:text-emerald-600">Cari Venue</Link>
          {user && <Link href="/bookings" className="text-sm font-semibold text-gray-600 transition-colors hover:text-emerald-600">Booking Saya</Link>}
        </div>

        {/* Desktop User Actions */}
        <div className="hidden items-center gap-4 md:flex">
          {user && (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => { setNotifOpen(!notifOpen); if (!notifOpen) fetchNotifications(); }}
                className="relative rounded-full p-2.5 text-gray-500 transition-all hover:bg-emerald-50 hover:text-emerald-600"
                title="Notifikasi"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 22c1.38 0 2.5-1.12 2.5-2.5H9.5c0 1.38 1.12 2.5 2.5 2.5zm6-5.5v-4.5c0-3.07-1.63-5.64-4.5-6.32V5c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 6.36 6 8.93 6 12v4.5l-1.5 1.5v1h15v-1l-1.5-1.5z" />
                </svg>
                {unreadCount > 0 && (
                  <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-sm ring-2 ring-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 animate-fade-in-up rounded-2xl border border-gray-100 bg-white p-2 shadow-2xl ring-1 ring-black/5">
                  <div className="flex items-center justify-between px-3 py-2">
                    <h3 className="font-semibold text-gray-900">Notifikasi</h3>
                    {unreadCount > 0 && (
                      <button onClick={markAllRead} className="text-xs font-medium text-emerald-600 hover:text-emerald-700">Tandai semua dibaca</button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto rounded-xl">
                    {notifications.length === 0 ? (
                      <p className="p-4 text-center text-sm text-gray-500">Tidak ada notifikasi.</p>
                    ) : (
                      notifications.slice(0, 10).map((notif) => (
                         <button
                          key={notif.id}
                          onClick={() => !notif.read && markRead(notif.id)}
                          className={`block w-full rounded-xl px-4 py-3 text-left transition hover:bg-gray-50 ${!notif.read ? 'bg-emerald-50/50' : ''}`}
                        >
                          <p className="text-sm font-semibold text-gray-900">{notif.title}</p>
                          <p className="mt-0.5 text-xs text-gray-600">{notif.message}</p>
                          <p className="mt-1 text-[10px] font-medium text-gray-400">{timeAgo(notif.createdAt)}</p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
          {user ? (
            <div className="flex items-center gap-3 border-l pl-4">
              <Link href={dashboardHref} className="text-sm font-semibold text-gray-700 transition hover:text-emerald-600">{user.name}</Link>
              <button onClick={handleLogout} className="rounded-full bg-gray-50 px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-100">Keluar</button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link href="/login" className="px-4 py-2 text-sm font-semibold text-gray-600 transition hover:text-emerald-600">Masuk</Link>
              <Link href="/register" className="rounded-full bg-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow-sm shadow-emerald-500/20 transition hover:bg-emerald-700 hover:shadow-emerald-500/30">Daftar</Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="flex items-center gap-3 md:hidden">
           {user && (
            <button
              onClick={() => { setNotifOpen(!notifOpen); if (!notifOpen) fetchNotifications(); }}
              className="relative p-2 text-gray-500"
            >
              <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 22c1.38 0 2.5-1.12 2.5-2.5H9.5c0 1.38 1.12 2.5 2.5 2.5zm6-5.5v-4.5c0-3.07-1.63-5.64-4.5-6.32V5c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 6.36 6 8.93 6 12v4.5l-1.5 1.5v1h15v-1l-1.5-1.5z" />
              </svg>
              {unreadCount > 0 && <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white"></span>}
            </button>
          )}
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 text-gray-600">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="absolute left-0 top-16 w-full animate-fade-in-up border-b border-gray-100 bg-white px-4 pb-6 pt-4 shadow-xl md:hidden">
          <div className="flex flex-col gap-4">
            <Link href="/" onClick={() => setMobileMenuOpen(false)} className="text-base font-semibold text-gray-800">Beranda</Link>
            <Link href="/venues" onClick={() => setMobileMenuOpen(false)} className="text-base font-semibold text-gray-800">Cari Venue</Link>
            {user && <Link href="/bookings" onClick={() => setMobileMenuOpen(false)} className="text-base font-semibold text-gray-800">Booking Saya</Link>}
            
            <hr className="my-2 border-gray-100" />
            
            {user ? (
              <>
                <Link href={dashboardHref} onClick={() => setMobileMenuOpen(false)} className="text-base font-semibold text-emerald-600">Dashboard: {user.name}</Link>
                <button onClick={() => { setMobileMenuOpen(false); handleLogout(); }} className="text-left text-base font-semibold text-gray-500">Keluar</button>
              </>
            ) : (
              <div className="flex flex-col gap-3 pt-2">
                <Link href="/login" onClick={() => setMobileMenuOpen(false)} className="w-full rounded-xl bg-gray-50 py-3 text-center text-sm font-semibold text-gray-700">Masuk</Link>
                <Link href="/register" onClick={() => setMobileMenuOpen(false)} className="w-full rounded-xl bg-emerald-600 py-3 text-center text-sm font-semibold text-white">Daftar Sekarang</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
