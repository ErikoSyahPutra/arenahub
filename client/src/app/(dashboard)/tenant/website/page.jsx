'use client';

import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { apiGetMyTenant, apiUpdateMyTenant } from '@/lib/api';
import { Save, Globe, Palette, Type, Image as ImageIcon } from 'lucide-react';

const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000';
const protocol = rootDomain.includes('localhost') ? 'http' : 'https';

export default function TenantWebsitePage() {
  const [tenant, setTenant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    slug: '',
    theme: {
      primaryColor: '#10b981', // default emerald-500
      heroTitle: 'Booking Lapangan Olahraga Mudah & Cepat',
      heroSubtitle: 'Temukan lapangan terbaik dan pesan secara online dalam hitungan menit.',
      heroImage: 'https://images.unsplash.com/photo-1543326727-cf6c39e8f84c?q=80&w=1200&auto=format&fit=crop',
    }
  });

  const load = async () => {
    try {
      const t = await apiGetMyTenant();
      setTenant(t.data);
      if (t.data) {
        setForm({
          slug: t.data.slug || '',
          theme: t.data.theme && Object.keys(t.data.theme).length > 0 ? t.data.theme : form.theme,
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiUpdateMyTenant({
        slug: form.slug.toLowerCase().replace(/[^a-z0-9-]/g, ''),
        theme: form.theme,
      });
      toast.success('Pengaturan website berhasil disimpan!');
      load();
    } catch (err) {
      toast.error(err.message || 'Gagal menyimpan pengaturan.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  if (!tenant || tenant.status !== 'APPROVED') {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center flex flex-col items-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 mb-4">
          <svg className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
        </div>
        <h2 className="mt-3 text-lg font-extrabold text-amber-800">Tenant Belum Disetujui</h2>
        <p className="mt-2 text-sm text-amber-700">Fitur Website Builder hanya tersedia untuk GOR yang sudah disetujui oleh Mega Admin.</p>
      </div>
    );
  }

  const domainURL = form.slug ? `${protocol}://${form.slug}.${rootDomain}` : null;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">Kustomisasi Website</h1>
          <p className="text-sm text-gray-500 mt-1">Atur tampilan landing page eksklusif untuk GOR Anda.</p>
        </div>
        {domainURL && (
          <a href={domainURL} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-xl bg-gray-100 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-200">
            <Globe className="h-4 w-4" /> Kunjungi Website
          </a>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <Card className="p-6">
          <div className="mb-5 flex items-center gap-3 border-b border-gray-100 pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><Globe className="h-5 w-5" /></div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Alamat Website</h2>
              <p className="text-sm text-gray-500">Tentukan link untuk GOR Anda.</p>
            </div>
          </div>
          <div>
            <div className="flex items-center">
              <span className="flex h-12 items-center rounded-l-xl border border-r-0 border-gray-200 bg-gray-50 px-3 text-sm font-medium text-gray-500">{protocol}://</span>
              <input type="text" placeholder="namagor" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })} className="h-12 w-full flex-1 border border-gray-200 px-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20" required />
              <span className="flex h-12 items-center rounded-r-xl border border-l-0 border-gray-200 bg-gray-50 px-3 text-sm font-medium text-gray-500">.{rootDomain}</span>
            </div>
            <p className="mt-2 text-xs text-gray-400">Hanya huruf kecil, angka, dan strip (-).</p>
          </div>
        </Card>

        <Card className="p-6">
          <div className="mb-5 flex items-center gap-3 border-b border-gray-100 pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600"><Palette className="h-5 w-5" /></div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Warna Tema</h2>
              <p className="text-sm text-gray-500">Pilih warna utama merek GOR Anda.</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <input type="color" value={form.theme.primaryColor} onChange={(e) => setForm({ ...form, theme: { ...form.theme, primaryColor: e.target.value } })} className="h-12 w-12 cursor-pointer rounded-xl border-0 p-0" />
            <input type="text" value={form.theme.primaryColor} onChange={(e) => setForm({ ...form, theme: { ...form.theme, primaryColor: e.target.value } })} className="h-12 w-32 rounded-xl border border-gray-200 px-3 text-sm font-mono uppercase outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="mb-5 flex items-center gap-3 border-b border-gray-100 pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600"><Type className="h-5 w-5" /></div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Konten Landing Page</h2>
              <p className="text-sm text-gray-500">Ubah teks dan gambar pada halaman utama.</p>
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-gray-700">Judul Utama (Hero Title)</label>
              <input type="text" value={form.theme.heroTitle} onChange={(e) => setForm({ ...form, theme: { ...form.theme, heroTitle: e.target.value } })} className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-gray-700">Deskripsi (Subtitle)</label>
              <textarea rows="2" value={form.theme.heroSubtitle} onChange={(e) => setForm({ ...form, theme: { ...form.theme, heroSubtitle: e.target.value } })} className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20" />
            </div>
            <div>
              <label className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-gray-700"><ImageIcon className="h-4 w-4"/> URL Gambar Banner</label>
              <input type="url" value={form.theme.heroImage} onChange={(e) => setForm({ ...form, theme: { ...form.theme, heroImage: e.target.value } })} className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20" placeholder="https://..." />
              {form.theme.heroImage && (
                <div className="mt-3 h-36 w-full overflow-hidden rounded-xl border border-gray-200">
                  <img src={form.theme.heroImage} alt="Preview" className="h-full w-full object-cover" />
                </div>
              )}
            </div>
          </div>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" loading={saving} className="flex items-center gap-2 px-8 py-3">
            <Save className="h-4 w-4" /> Simpan Pengaturan
          </Button>
        </div>
      </form>
    </div>
  );
}
