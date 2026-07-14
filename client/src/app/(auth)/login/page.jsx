'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import Button from '@/components/ui/Button';
import { apiLogin } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const router = useRouter();

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await apiLogin(form);
      login(res.data.token, res.data.user);
      toast.success(`Berhasil masuk sebagai ${res.data.user.name}!`);
      if (res.data.user.role === 'MEGA_ADMIN') router.push('/admin');
      else if (res.data.user.role === 'TENANT_OWNER') router.push('/tenant');
      else router.push('/');
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (email) => {
    setLoading(true);
    setError('');
    try {
      const res = await apiLogin({ email, password: 'password' });
      login(res.data.token, res.data.user);
      toast.success(`Berhasil masuk sebagai ${res.data.user.name}!`);
      if (res.data.user.role === 'MEGA_ADMIN') router.push('/admin');
      else if (res.data.user.role === 'TENANT_OWNER') router.push('/tenant');
      else router.push('/');
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in-up rounded-3xl bg-white/95 p-8 shadow-2xl ring-1 ring-white/20 backdrop-blur-md sm:p-10">
      <div className="mb-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 shadow-inner">
          {/* Iconsax GOR/Stadium Outline SVG */}
          <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <path strokeLinecap="round" d="M12 3v18M3 12h18M12 12a3 3 0 100-6 3 3 0 000 6z" />
          </svg>
        </div>
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-gray-900">Selamat Datang</h1>
        <p className="mt-1 text-sm text-gray-500">Masuk ke akun ArenaHub Anda</p>
      </div>
      
      {error && <div className="mb-4 rounded-xl bg-red-50 p-3 text-sm font-medium text-red-600 ring-1 ring-red-100">{error}</div>}
      
      <form onSubmit={submit} className="space-y-5">
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">Email</label>
          <input className="w-full rounded-xl border border-gray-200 bg-gray-50/55 px-4 py-3 text-sm outline-none transition-all focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20" type="email" placeholder="nama@email.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">Password</label>
          <input className="w-full rounded-xl border border-gray-200 bg-gray-50/55 px-4 py-3 text-sm outline-none transition-all focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20" type="password" placeholder="••••••••" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        </div>
        <Button type="submit" className="w-full py-3" loading={loading}>Masuk</Button>
      </form>
      
      <p className="mt-6 text-center text-sm text-gray-500">Belum punya akun? <Link href="/register" className="font-bold text-emerald-600 hover:text-emerald-700">Daftar</Link></p>

      {/* Sandbox Quick Access */}
      <div className="mt-8 pt-6 border-t border-gray-100 space-y-3">
        <p className="text-center text-[10px] font-extrabold text-gray-400 uppercase tracking-widest">Akses Instan (Sandbox)</p>
        <div className="grid grid-cols-3 gap-2">
          <button 
            type="button"
            onClick={() => handleQuickLogin('user@example.com')}
            className="flex flex-col items-center justify-center p-2.5 rounded-xl border border-gray-100 hover:border-emerald-100 hover:bg-emerald-50/10 transition group text-center"
          >
            <span className="text-xs font-bold text-gray-700 group-hover:text-emerald-600">User</span>
            <span className="text-[8px] text-gray-400 mt-0.5">Pelanggan</span>
          </button>
          <button 
            type="button"
            onClick={() => handleQuickLogin('owner@example.com')}
            className="flex flex-col items-center justify-center p-2.5 rounded-xl border border-gray-100 hover:border-emerald-100 hover:bg-emerald-50/10 transition group text-center"
          >
            <span className="text-xs font-bold text-gray-700 group-hover:text-emerald-600">Tenant</span>
            <span className="text-[8px] text-gray-400 mt-0.5">Pemilik GOR</span>
          </button>
          <button 
            type="button"
            onClick={() => handleQuickLogin('admin@example.com')}
            className="flex flex-col items-center justify-center p-2.5 rounded-xl border border-gray-100 hover:border-emerald-100 hover:bg-emerald-50/10 transition group text-center"
          >
            <span className="text-xs font-bold text-gray-700 group-hover:text-emerald-600">Admin</span>
            <span className="text-[8px] text-gray-400 mt-0.5">Mega Admin</span>
          </button>
        </div>
      </div>
    </div>
  );
}
