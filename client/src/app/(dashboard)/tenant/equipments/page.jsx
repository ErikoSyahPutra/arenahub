'use client';

import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { apiGetMyEquipments, apiCreateEquipment, apiUpdateEquipment, apiDeleteEquipment } from '@/lib/api';
import { Plus, Edit2, Trash2, Box } from 'lucide-react';

export default function TenantEquipmentsPage() {
  const [equipments, setEquipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  const [form, setForm] = useState({ name: '', description: '', price: '', stock: '' });
  const [saving, setSaving] = useState(false);

  const fetchEquipments = async () => {
    try {
      const res = await apiGetMyEquipments();
      setEquipments(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchEquipments(); }, []);

  const openModal = (eq = null) => {
    if (eq) {
      setEditingId(eq.id);
      setForm({ name: eq.name, description: eq.description || '', price: eq.price, stock: eq.stock });
    } else {
      setEditingId(null);
      setForm({ name: '', description: '', price: '', stock: '' });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setForm({ name: '', description: '', price: '', stock: '' });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await apiUpdateEquipment(editingId, form);
        toast.success('Peralatan berhasil diperbarui!');
      } else {
        await apiCreateEquipment(form);
        toast.success('Peralatan berhasil ditambahkan!');
      }
      closeModal();
      fetchEquipments();
    } catch (err) {
      toast.error(err.message || 'Terjadi kesalahan');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Hapus peralatan ini?')) return;
    try {
      await apiDeleteEquipment(id);
      toast.success('Peralatan berhasil dihapus!');
      fetchEquipments();
    } catch (err) {
      toast.error(err.message || 'Gagal menghapus');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">Peralatan GOR</h1>
          <p className="mt-1 text-sm text-gray-500">Kelola inventaris peralatan yang bisa disewa oleh pengunjung.</p>
        </div>
        <Button onClick={() => openModal()} className="flex items-center gap-2">
          <Plus className="h-4 w-4" /> Tambah Peralatan
        </Button>
      </div>

      {error && <p className="text-sm font-medium text-red-600">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {equipments.map((eq) => (
          <Card key={eq.id} className="flex flex-col p-6 transition-all hover:border-emerald-200 hover:shadow-md">
            <div className="flex items-center justify-between mb-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <Box className="h-6 w-6" />
              </div>
              <div className="flex gap-1">
                <button onClick={() => openModal(eq)} className="rounded-xl p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-blue-600">
                  <Edit2 className="h-4 w-4" />
                </button>
                <button onClick={() => handleDelete(eq.id)} className="rounded-xl p-2 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            <h3 className="text-lg font-bold text-gray-900">{eq.name}</h3>
            <p className="mt-1 flex-1 text-sm text-gray-500 line-clamp-2">{eq.description || 'Tidak ada deskripsi'}</p>
            <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
              <div>
                <p className="text-xs font-semibold text-gray-400">Harga Sewa</p>
                <p className="text-sm font-bold text-gray-900">Rp {parseInt(eq.price).toLocaleString('id-ID')}</p>
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold text-gray-400">Stok</p>
                <p className="text-sm font-bold text-emerald-600">{eq.stock} Unit</p>
              </div>
            </div>
          </Card>
        ))}
        {equipments.length === 0 && (
          <div className="col-span-full rounded-2xl border border-dashed border-gray-300 p-12 text-center">
            <Box className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-3 font-bold text-gray-900">Belum ada peralatan</h3>
            <p className="mt-1 text-sm text-gray-500">Tambahkan bola, rompi, atau raket untuk mulai disewakan.</p>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={closeModal} aria-label="Close" />
          <Card className="relative w-full max-w-md animate-fade-in-up p-6">
            <h2 className="mb-6 text-xl font-extrabold text-gray-900">{editingId ? 'Edit Peralatan' : 'Tambah Peralatan'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">Nama Peralatan</label>
                <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20" placeholder="Cth: Bola Futsal Specs" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">Deskripsi (Opsional)</label>
                <textarea rows="2" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-gray-700">Harga (Rp)</label>
                  <input type="number" min="0" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20" />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-gray-700">Total Stok</label>
                  <input type="number" min="1" required value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20" />
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-3 border-t border-gray-100 pt-5">
                <Button type="button" variant="secondary" onClick={closeModal}>Batal</Button>
                <Button type="submit" loading={saving}>Simpan</Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
