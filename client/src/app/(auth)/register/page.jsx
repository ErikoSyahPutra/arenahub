'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import { apiRegister } from '@/lib/api';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'USER' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      await apiRegister(form);
      router.push('/login');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in-up rounded-3xl bg-white/95 p-8 shadow-2xl ring-1 ring-white/20 backdrop-blur-md sm:p-10">
      <div className="mb-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-3xl shadow-sm">🏟️</div>
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-gray-900">Buat Akun</h1>
        <p className="mt-1 text-sm text-gray-500">Daftar sebagai penyewa atau pemilik GOR</p>
      </div>
      {error && <div className="mb-4 rounded-xl bg-red-50 p-3 text-sm font-medium text-red-600 ring-1 ring-red-100">{error}</div>}
      <form onSubmit={submit} className="space-y-5">
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">Nama Lengkap</label>
          <input className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-3 text-sm outline-none transition-all focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20" placeholder="Masukkan nama lengkap" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">Email</label>
          <input className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-3 text-sm outline-none transition-all focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20" type="email" placeholder="nama@email.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">Password</label>
          <input className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-3 text-sm outline-none transition-all focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20" type="password" placeholder="Minimal 6 karakter" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">Daftar Sebagai</label>
          <div className="grid grid-cols-2 gap-3">
            <label className={`flex cursor-pointer flex-col items-center rounded-xl border-2 p-4 text-center transition-all ${form.role === 'USER' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-gray-200 text-gray-500 hover:border-emerald-200'}`}>
              <input type="radio" name="role" value="USER" checked={form.role === 'USER'} onChange={() => setForm({ ...form, role: 'USER' })} className="sr-only" />
              <span className="text-2xl mb-1">🏃</span>
              <span className="text-sm font-bold">Penyewa</span>
              <span className="text-[11px] opacity-70">Booking lapangan</span>
            </label>
            <label className={`flex cursor-pointer flex-col items-center rounded-xl border-2 p-4 text-center transition-all ${form.role === 'TENANT_OWNER' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-gray-200 text-gray-500 hover:border-emerald-200'}`}>
              <input type="radio" name="role" value="TENANT_OWNER" checked={form.role === 'TENANT_OWNER'} onChange={() => setForm({ ...form, role: 'TENANT_OWNER' })} className="sr-only" />
              <span className="text-2xl mb-1">🏢</span>
              <span className="text-sm font-bold">Pemilik GOR</span>
              <span className="text-[11px] opacity-70">Sewakan venue</span>
            </label>
          </div>
        </div>
        <Button type="submit" className="w-full py-3" loading={loading}>Daftar Sekarang</Button>
      </form>
      <p className="mt-6 text-center text-sm text-gray-500">Sudah punya akun? <Link href="/login" className="font-bold text-emerald-600 hover:text-emerald-700">Masuk</Link></p>
    </div>
  );
}
