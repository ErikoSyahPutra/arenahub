'use client';

import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { MapPin, CalendarDays, Map, DollarSign, Wallet, Percent, Building2 } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { apiGetMyTenant, apiGetMyTenantStats, apiRegisterTenant } from '@/lib/api';
import { formatCurrency, getStatusColor } from '@/lib/utils';

export default function TenantDashboardPage() {
  const [tenant, setTenant] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', address: '', description: '' });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const t = await apiGetMyTenant();
      setTenant(t.data);
      const s = await apiGetMyTenantStats();
      setStats(s.data);
    } catch (err) {
      setTenant(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const submitTenant = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await apiRegisterTenant(form);
      toast.success('Pendaftaran GOR berhasil diajukan! Menunggu persetujuan Admin.');
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  if (!tenant) {
    return (
      <div className="mx-auto max-w-xl">
        <Card className="overflow-hidden">
          <div className="bg-gradient-to-br from-emerald-500 to-green-600 px-8 py-10 text-center text-white">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 text-white backdrop-blur-sm">
              <svg className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" />
              </svg>
            </div>
            <h1 className="mt-4 text-2xl font-extrabold">Daftarkan GOR Anda</h1>
            <p className="mt-2 text-emerald-100">Data akan masuk ke Mega Admin untuk approval.</p>
          </div>
          <form onSubmit={submitTenant} className="space-y-5 p-8">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-gray-700">Nama GOR</label>
              <input className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20" placeholder="Contoh: GOR Makmur Jaya" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-gray-700">Alamat</label>
              <input className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20" placeholder="Jl. Olahraga No. 1" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-gray-700">Deskripsi</label>
              <textarea className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20" rows="3" placeholder="Deskripsi singkat tentang GOR Anda" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <Button loading={saving} className="w-full py-3">Daftarkan Tenant</Button>
          </form>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-green-600 text-white shadow-lg shadow-emerald-500/30">
            <Building2 className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">{tenant.name}</h1>
            <div className="mt-1 flex items-center gap-1.5 text-sm font-medium text-gray-500">
              <MapPin className="h-4 w-4" />
              <span>{tenant.address}</span>
            </div>
          </div>
        </div>
        <Badge className={getStatusColor(tenant.status)}>{tenant.status}</Badge>
      </div>
      {tenant.status !== 'APPROVED' && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-800 shadow-sm flex items-center gap-2.5">
          <svg className="h-5 w-5 text-amber-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
          <span>Tenant belum approved, lapangan belum tampil ke user.</span>
        </div>
      )}
      {stats && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600"><CalendarDays className="h-6 w-6" /></div>
                <div><p className="text-sm font-semibold text-gray-500">Booking Hari Ini</p><p className="text-2xl font-extrabold text-gray-900">{stats.todayBookings}</p></div>
              </div>
            </Card>
            <Card className="p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-600"><Map className="h-6 w-6" /></div>
                <div><p className="text-sm font-semibold text-gray-500">Total Lapangan</p><p className="text-2xl font-extrabold text-gray-900">{stats.totalFields}</p></div>
              </div>
            </Card>
          </div>
          
          <h2 className="text-lg font-extrabold tracking-tight text-gray-900">Laporan Pendapatan Bulan Ini</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <Card className="p-6">
              <div className="flex items-center gap-2 text-sm font-bold text-gray-500 mb-3"><DollarSign className="h-4 w-4" /> Pendapatan Kotor</div>
              <p className="text-3xl font-extrabold tracking-tight text-gray-900">{formatCurrency(stats.monthlyRevenue.gross)}</p>
            </Card>
            <Card className="p-6 border-red-100 bg-red-50/30">
              <div className="flex items-center gap-2 text-sm font-bold text-red-600 mb-3"><Percent className="h-4 w-4" /> Komisi Platform ({(stats.monthlyRevenue.commissionRate * 100).toFixed(0)}%)</div>
              <p className="text-3xl font-extrabold tracking-tight text-red-600">-{formatCurrency(stats.monthlyRevenue.commissionAmount)}</p>
            </Card>
            <Card className="p-6 border-emerald-100 bg-emerald-50/30">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-700 mb-3"><Wallet className="h-4 w-4" /> Pendapatan Bersih</div>
              <p className="text-3xl font-extrabold tracking-tight text-emerald-600">{formatCurrency(stats.monthlyRevenue.net)}</p>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
