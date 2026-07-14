'use client';

import { useEffect, useState } from 'react';
import { notFound, useParams } from 'next/navigation';
import Link from 'next/link';
import { apiGetTenantBySlug } from '@/lib/api';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

const mainUrl = process.env.NEXT_PUBLIC_MAIN_URL || 'http://localhost:3000';

export default function TenantLandingPage() {
  const { slug } = useParams();
  const [tenant, setTenant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!slug) return;
    apiGetTenantBySlug(slug)
      .then((res) => {
        if (res.data) setTenant(res.data);
        else setError(true);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <LoadingSpinner />;
  if (error || !tenant) return notFound();

  // Parse theme or use defaults
  const theme = tenant.theme && Object.keys(tenant.theme).length > 0 ? tenant.theme : {
    primaryColor: '#10b981',
    heroTitle: `Selamat Datang di ${tenant.name}`,
    heroSubtitle: 'Sewa lapangan dengan mudah dan cepat tanpa antre.',
    heroImage: 'https://images.unsplash.com/photo-1543326727-cf6c39e8f84c?q=80&w=1200&auto=format&fit=crop',
  };

  return (
    <div className="min-h-screen bg-gray-50" style={{ '--color-primary': theme.primaryColor }}>
      {/* Navbar for Tenant Website */}
      <nav className="sticky top-0 z-50 flex h-16 items-center justify-between border-b border-gray-100/50 bg-white/80 px-6 backdrop-blur-md sm:px-12">
        <div className="flex items-center gap-2 text-xl font-black tracking-tight" style={{ color: 'var(--color-primary)' }}>
          {tenant.name}
        </div>
        <div className="flex items-center gap-6">
          <a href="#lapangan" className="text-sm font-semibold text-gray-600 transition-colors hover:text-gray-900">Fasilitas</a>
          <a href="#lokasi" className="text-sm font-semibold text-gray-600 transition-colors hover:text-gray-900">Lokasi</a>
          <Link 
            href={`${mainUrl}/fields/${tenant.fields?.[0]?.id || ''}`} 
            className="rounded-full px-5 py-2.5 text-xs font-bold text-white shadow-md transition hover:opacity-90 active:scale-95"
            style={{ backgroundColor: 'var(--color-primary)', boxShadow: '0 4px 10px -2px var(--color-primary)' }}
          >
            Booking Sekarang
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative flex min-h-[75vh] items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img src={theme.heroImage} alt="Hero" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/40 to-transparent mix-blend-multiply"></div>
          <div className="absolute inset-0 bg-black/30"></div>
        </div>
        <div className="relative z-10 mx-auto w-full max-w-4xl px-6 pt-16 text-center animate-fade-in-up">
          <span className="mb-4 inline-block rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-white backdrop-blur-md ring-1 ring-white/20">Official Venue</span>
          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-6xl text-wrap-balance drop-shadow-md">
            {theme.heroTitle}
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base text-gray-200 text-wrap-pretty drop-shadow-sm sm:text-xl">
            {theme.heroSubtitle}
          </p>
          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
            <a 
              href="#lapangan" 
              className="inline-flex items-center justify-center rounded-xl px-8 py-3.5 text-sm font-bold text-white shadow-xl transition hover:opacity-95 active:scale-95" 
              style={{ backgroundColor: 'var(--color-primary)' }}
            >
              Lihat Fasilitas
              <svg className="ml-2 h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
              </svg>
            </a>
          </div>
        </div>
      </section>

      {/* Fields / Lapangan Section */}
      <section id="lapangan" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-gray-900">Fasilitas Lapangan Kami</h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-gray-500">Pilih lapangan yang sesuai dengan kebutuhan olahraga Anda.</p>
        </div>

        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {tenant.fields?.length > 0 ? (
            tenant.fields.map((field) => (
              <div key={field.id} className="group flex h-full flex-col overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:border-emerald-50">
                {/* Field photo container */}
                <div className="relative h-52 w-full overflow-hidden bg-gray-50 shrink-0">
                  {field.photo ? (
                    <img src={field.photo} alt={field.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gray-100/50">
                      {/* Iconsax GOR/Stadium Outline SVG */}
                      <svg className="h-12 w-12 text-gray-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <rect x="3" y="3" width="18" height="18" rx="5" />
                        <path strokeLinecap="round" d="M12 3v18M3 12h18M12 12a3 3 0 100-6 3 3 0 000 6z" />
                      </svg>
                    </div>
                  )}
                  <div className="absolute right-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-gray-700 shadow-sm backdrop-blur-sm">
                    {field.type}
                  </div>
                </div>

                {/* Card body */}
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div className="space-y-3">
                    <h3 className="text-lg font-bold text-gray-900 group-hover:text-[var(--color-primary)] transition-colors line-clamp-1">{field.name}</h3>
                    
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-black" style={{ color: 'var(--color-primary)' }}>
                        Rp {parseInt(field.pricePerHour).toLocaleString('id-ID')}
                      </span>
                      <span className="text-xs font-medium text-gray-400">/ jam</span>
                    </div>

                    {field.facilities && (
                      <div className="flex flex-wrap gap-1.5 pt-2">
                        {field.facilities.split(',').map(f => f.trim()).filter(Boolean).map(f => (
                          <span key={f} className="rounded-lg bg-gray-50 px-2.5 py-1 text-[10px] font-bold text-gray-500 border border-gray-100 uppercase tracking-wider">{f}</span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-8 pt-4 border-t border-gray-50">
                    <Link 
                      href={`${mainUrl}/fields/${field.id}`} 
                      className="flex w-full items-center justify-center rounded-xl py-3.5 text-sm font-bold text-white shadow-lg transition-all hover:opacity-90 active:scale-[0.98]"
                      style={{ backgroundColor: 'var(--color-primary)', boxShadow: '0 4px 14px -4px var(--color-primary)' }}
                    >
                      Pilih Jadwal & Booking
                    </Link>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full rounded-2xl border border-dashed border-gray-300 p-12 text-center">
              <svg className="mx-auto h-12 w-12 text-gray-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <path strokeLinecap="round" d="M12 3v18M3 12h18M12 12a3 3 0 100-6 3 3 0 000 6z" />
              </svg>
              <h3 className="mt-3 font-bold text-gray-900">Belum Ada Lapangan</h3>
              <p className="mt-1 text-sm text-gray-500">Pemilik belum menambahkan lapangan untuk disewakan.</p>
            </div>
          )}
        </div>
      </section>

      {/* About & Location Section */}
      <section id="lokasi" className="bg-white py-20 border-t border-gray-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div className="space-y-6">
              <div>
                <h2 className="text-3xl font-extrabold tracking-tight text-gray-900">Tentang Kami</h2>
                <p className="mt-4 text-base text-gray-600 leading-relaxed">{tenant.description || 'GOR terbaik di kota Anda dengan fasilitas standar nasional.'}</p>
              </div>
              
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-50 text-gray-600 border border-gray-100 mt-0.5">
                  {/* Iconsax Location Outline SVG */}
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25s-7.5-4.108-7.5-11.25a7.5 7.5 0 1115 0z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">Lokasi Venue</h3>
                  <p className="mt-1 text-sm text-gray-500 leading-relaxed">{tenant.address}</p>
                </div>
              </div>
            </div>

            <div className="relative h-[320px] overflow-hidden rounded-3xl border border-gray-100 bg-gray-50 shadow-inner">
              {/* Fake Maps template */}
              <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:16px_16px]"></div>
              <div className="flex h-full w-full flex-col items-center justify-center text-gray-400 p-6 text-center space-y-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 shadow-sm border border-emerald-100/50 animate-bounce">
                  <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25s-7.5-4.108-7.5-11.25a7.5 7.5 0 1115 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-800">Peta Lokasi Interaktif</p>
                  <p className="text-xs text-gray-400 mt-1 max-w-xs mx-auto">Klik untuk petunjuk arah langsung melalui navigasi Google Maps.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-50 border-t border-gray-100 py-12 text-center text-gray-500">
        <p className="text-sm font-medium">© {new Date().getFullYear()} {tenant.name}. Diberdayakan oleh ArenaHub.</p>
      </footer>
    </div>
  );
}
