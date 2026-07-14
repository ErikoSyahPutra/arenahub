'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import Card from '@/components/ui/Card';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { apiGetTenants, apiLogin } from '@/lib/api';
import { useAuth } from '@/lib/auth';

const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000';
const protocol = rootDomain.includes('localhost') ? 'http' : 'https';

export default function LandingPage() {
  const [search, setSearch] = useState('');
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { login } = useAuth();

  useEffect(() => {
    apiGetTenants().then((res) => setTenants(res.data.slice(0, 6))).catch(console.error).finally(() => setLoading(false));
  }, []);

  const submit = (event) => {
    event.preventDefault();
    router.push(`/venues${search ? `?search=${encodeURIComponent(search)}` : ''}`);
  };

  const handleQuickLogin = async (email) => {
    try {
      const res = await apiLogin({ email, password: 'password' });
      login(res.data.token, res.data.user);
      toast.success(`Berhasil masuk sebagai ${res.data.user.name}!`);
      if (res.data.user.role === 'MEGA_ADMIN') router.push('/admin');
      else if (res.data.user.role === 'TENANT_OWNER') router.push('/tenant');
      else router.push('/');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#fdfdfd]">
      {/* Modern Hero Section */}
      <section className="relative overflow-hidden bg-gray-900 px-4 py-24 sm:py-32 lg:px-8">
        <div className="absolute inset-0 z-0">
          <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-emerald-500/20 blur-[120px]"></div>
          <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-blue-500/10 blur-[120px]"></div>
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
        </div>
        
        <div className="relative z-10 mx-auto max-w-4xl text-center">
          <span className="inline-flex animate-fade-in-up items-center rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400 ring-1 ring-inset ring-emerald-500/20">Platform Booking Olahraga #1</span>
          <h1 className="mt-6 animate-fade-in-up text-5xl font-extrabold tracking-tight text-white sm:text-7xl" style={{ animationDelay: '0.1s' }}>
            Temukan <span className="text-emerald-400">Arena</span> Terbaikmu
          </h1>
          <p className="mx-auto mt-6 max-w-2xl animate-fade-in-up text-lg text-gray-300 sm:text-xl" style={{ animationDelay: '0.2s' }}>
            Platform SaaS revolusioner untuk menemukan dan memesan fasilitas olahraga di seluruh kota dengan instan dan aman.
          </p>
          
          <form onSubmit={submit} className="mx-auto mt-10 flex max-w-2xl animate-fade-in-up flex-col gap-3 rounded-3xl bg-white/10 p-3 shadow-2xl backdrop-blur-md ring-1 ring-white/20 sm:flex-row sm:rounded-full" style={{ animationDelay: '0.3s' }}>
            <div className="relative flex-1">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              </div>
              <input 
                className="w-full rounded-2xl sm:rounded-full bg-white/90 py-4 pl-12 pr-4 text-sm font-medium text-gray-900 outline-none transition focus:bg-white focus:ring-2 focus:ring-emerald-500" 
                placeholder="Cari GOR, futsal, atau nama venue..." 
                value={search} 
                onChange={(e) => setSearch(e.target.value)} 
              />
            </div>
            <button className="flex items-center justify-center rounded-2xl sm:rounded-full bg-emerald-500 px-8 py-4 text-sm font-bold text-white transition hover:bg-emerald-400 hover:shadow-[0_0_20px_rgba(16,185,129,0.4)]">
              Cari Venue
            </button>
          </form>
        </div>
      </section>

      {/* Quick Login Widget / Demo Control Panel */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-gray-100 bg-white p-8 shadow-sm ring-1 ring-gray-900/5 sm:p-12">
          <div className="mx-auto max-w-2xl text-center">
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700">Sandbox Demo Panel</span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">Akses Masuk Instan (Uji Coba)</h2>
            <p className="mt-2 text-sm text-gray-500">Pilih salah satu peran di bawah ini untuk masuk secara instan dan menjelajahi seluruh fitur ArenaHub secara offline tanpa perlu password.</p>
          </div>
          
          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            {/* normal user */}
            <div className="flex flex-col justify-between rounded-2xl border border-gray-100 bg-gray-50/50 p-6 transition-all hover:border-emerald-200 hover:shadow-md">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  {/* Iconsax User Icon */}
                  <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                  </svg>
                </div>
                <h3 className="mt-4 font-bold text-gray-900">Penyewa (User)</h3>
                <p className="mt-2 text-xs text-gray-500 leading-relaxed">Cari lapangan GOR terdekat, lakukan reservasi slot jam, sewa peralatan olahraga, dan dapatkan bukti invoice pembayaran QRIS.</p>
              </div>
              <button 
                onClick={() => handleQuickLogin('user@example.com')} 
                className="mt-6 w-full rounded-xl bg-white py-2.5 text-xs font-bold text-gray-700 shadow-sm ring-1 ring-gray-200 transition hover:bg-emerald-50 hover:text-emerald-700 hover:ring-emerald-200 active:scale-95"
              >
                Masuk sebagai Penyewa
              </button>
            </div>

            {/* GOR owner */}
            <div className="flex flex-col justify-between rounded-2xl border border-gray-100 bg-gray-50/50 p-6 transition-all hover:border-emerald-200 hover:shadow-md">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  {/* Iconsax Building/House Icon */}
                  <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" />
                  </svg>
                </div>
                <h3 className="mt-4 font-bold text-gray-900">Pemilik GOR (Tenant)</h3>
                <p className="mt-2 text-xs text-gray-500 leading-relaxed">Kelola data lapangan & harga, tambah ketersediaan sewa alat, terima pesanan masuk, serta akses grafik laporan profitabilitas bulanan.</p>
              </div>
              <button 
                onClick={() => handleQuickLogin('owner@example.com')} 
                className="mt-6 w-full rounded-xl bg-white py-2.5 text-xs font-bold text-gray-700 shadow-sm ring-1 ring-gray-200 transition hover:bg-emerald-50 hover:text-emerald-700 hover:ring-emerald-200 active:scale-95"
              >
                Masuk sebagai Pemilik GOR
              </button>
            </div>

            {/* mega admin */}
            <div className="flex flex-col justify-between rounded-2xl border border-gray-100 bg-gray-50/50 p-6 transition-all hover:border-emerald-200 hover:shadow-md">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  {/* Iconsax Key/Security Icon */}
                  <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751A11.959 11.959 0 0112 2.714z" />
                  </svg>
                </div>
                <h3 className="mt-4 font-bold text-gray-900">Mega Admin</h3>
                <p className="mt-2 text-xs text-gray-500 leading-relaxed">Setujui/tolak registrasi kemitraan GOR baru, pantau analitik volume transaksi harian platform, dan kelola statistik performa global.</p>
              </div>
              <button 
                onClick={() => handleQuickLogin('admin@example.com')} 
                className="mt-6 w-full rounded-xl bg-white py-2.5 text-xs font-bold text-gray-700 shadow-sm ring-1 ring-gray-200 transition hover:bg-emerald-50 hover:text-emerald-700 hover:ring-emerald-200 active:scale-95"
              >
                Masuk sebagai Mega Admin
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Venues Section */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-gray-900">Venue Eksklusif</h2>
            <p className="mt-2 text-gray-500">Pilihan GOR terbaik yang sudah diverifikasi oleh tim kami.</p>
          </div>
          <Link href="/venues" className="group flex items-center text-sm font-semibold text-emerald-600 transition hover:text-emerald-700">
            Jelajahi Semua 
            <span className="ml-1 inline-block transition-transform group-hover:translate-x-1">→</span>
          </Link>
        </div>
        
        {loading ? (
          <div className="flex justify-center py-20"><LoadingSpinner /></div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {tenants.map((tenant) => {
              const venueUrl = tenant.slug 
                ? (rootDomain.includes('localhost') && typeof window !== 'undefined'
                  ? `http://${tenant.slug}.localhost:${window.location.port || '3000'}`
                  : `${protocol}://${tenant.slug}.${rootDomain}`)
                : `/venues/${tenant.id}`;
              return (
                <a key={tenant.id} href={venueUrl} className="block h-full">
                  <Card className="group flex h-full flex-col overflow-hidden border-transparent shadow-md transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-emerald-900/5 hover:border-emerald-100">
                    <div className="relative h-48 w-full overflow-hidden bg-gray-50 shrink-0">
                      <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/10 to-emerald-100/20 mix-blend-multiply transition duration-300 group-hover:opacity-75"></div>
                      <div className="absolute inset-0 flex items-center justify-center">
                        {/* Iconsax GOR/Stadium Outline SVG */}
                        <svg className="h-16 w-16 text-emerald-600/70" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <rect x="3" y="3" width="18" height="18" rx="5" />
                          <path strokeLinecap="round" d="M12 3v18M3 12h18M12 12a3 3 0 100-6 3 3 0 000 6z" />
                        </svg>
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-6 bg-white">
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="truncate text-lg font-bold text-gray-900 group-hover:text-emerald-600 transition-colors">{tenant.name}</h3>
                        <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-600">{tenant._count?.fields || 0} Lapangan</span>
                      </div>
                      <p className="mt-3 line-clamp-2 text-xs text-gray-400 flex items-center gap-1.5 leading-relaxed">
                        {/* Iconsax Location SVG */}
                        <svg className="h-4 w-4 text-gray-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25s-7.5-4.108-7.5-11.25a7.5 7.5 0 1115 0z" />
                        </svg>
                        {tenant.address}
                      </p>
                    </div>
                  </Card>
                </a>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
