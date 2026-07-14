'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import FieldCard from '@/components/FieldCard';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { apiGetTenantById } from '@/lib/api';

export default function VenueDetailPage() {
  const { id } = useParams();
  const [tenant, setTenant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiGetTenantById(id).then((res) => setTenant(res.data)).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (error) return <div className="p-12 text-center text-red-600">{error}</div>;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-10 overflow-hidden rounded-3xl bg-gray-900 p-8 text-center text-white sm:p-16">
        <div className="absolute inset-0 z-0 opacity-20">
          <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-emerald-500/20 blur-[100px]"></div>
        </div>
        <div className="relative text-7xl drop-shadow-lg sm:text-8xl">🏟️</div>
        <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">{tenant.name}</h1>
        <p className="mt-3 text-gray-300 flex items-center justify-center gap-1.5">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
          {tenant.address}
        </p>
        {tenant.description && <p className="mx-auto mt-4 max-w-2xl text-gray-400 leading-relaxed">{tenant.description}</p>}
      </div>
      
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight text-gray-900">Lapangan Tersedia</h2>
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-600">{tenant.fields?.length || 0} lapangan</span>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {tenant.fields?.map((field) => <FieldCard key={field.id} field={field} tenantName={tenant.name} />)}
      </div>
      {tenant.fields?.length === 0 && <p className="rounded-2xl bg-white p-12 text-center text-gray-500 shadow-sm">Belum ada lapangan aktif.</p>}
    </div>
  );
}
