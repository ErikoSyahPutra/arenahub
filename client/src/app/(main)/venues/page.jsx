'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import Card from '@/components/ui/Card';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { apiGetTenants } from '@/lib/api';

const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000';
const protocol = rootDomain.includes('localhost') ? 'http' : 'https';

function VenuesContent() {
  const params = useSearchParams();
  const [search, setSearch] = useState(params.get('search') || '');
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiGetTenants(search).then((res) => setTenants(res.data)).catch(console.error).finally(() => setLoading(false));
  }, [search]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">Cari Venue</h1>
        <p className="mt-2 text-gray-500">Temukan GOR dan lapangan olahraga terbaik di kota Anda.</p>
      </div>
      <div className="relative max-w-lg">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
          <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
        </div>
        <input className="w-full rounded-2xl border border-gray-200 bg-white py-3.5 pl-12 pr-4 text-sm font-medium shadow-sm outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20" placeholder="Cari nama GOR atau olahraga..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      {loading ? <LoadingSpinner /> : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {tenants.map((tenant) => {
            const venueUrl = tenant.slug 
              ? (rootDomain.includes('localhost') && typeof window !== 'undefined'
                ? `http://${tenant.slug}.localhost:${window.location.port || '3000'}`
                : `${protocol}://${tenant.slug}.${rootDomain}`)
              : `/venues/${tenant.id}`;
            return (
              <a key={tenant.id} href={venueUrl} className="block h-full">
                <Card className="group flex h-full flex-col overflow-hidden border-transparent shadow-md transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-emerald-900/5 hover:border-emerald-100">
                  <div className="relative h-44 w-full overflow-hidden bg-gray-50 shrink-0">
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
                    <div>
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
                    {tenant.description && <p className="mt-4 line-clamp-2 text-xs text-gray-400 leading-relaxed border-t border-gray-50 pt-3">{tenant.description}</p>}
                  </div>
                </Card>
              </a>
            );
          })}
          {tenants.length === 0 && <p className="col-span-full rounded-2xl bg-white p-12 text-center text-gray-500 shadow-sm border border-gray-100">Tidak ada venue ditemukan.</p>}
        </div>
      )}
    </div>
  );
}

export default function VenuesPage() {
  return <Suspense fallback={<LoadingSpinner />}><VenuesContent /></Suspense>;
}
