'use client';

import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import Modal from '@/components/ui/Modal';
import { apiCreateField, apiDeleteField, apiGetMyFields, apiToggleMaintenance, apiUpdateField } from '@/lib/api';
import { FIELD_TYPE_LABELS, formatCurrency, getStatusColor } from '@/lib/utils';

const emptyForm = { name: '', type: 'FUTSAL', pricePerHour: '', openTime: '06:00', closeTime: '23:00', photo: '', facilities: '' };
const fieldTypes = ['FUTSAL', 'BADMINTON', 'BILLIARD', 'BASKETBALL', 'VOLLEYBALL', 'OTHER'];

export default function TenantFieldsPage() {
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    apiGetMyFields().then((res) => setFields(res.data)).catch((err) => toast.error(err.message)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(emptyForm); setModalOpen(true); };
  const openEdit = (field) => { setEditing(field); setForm({ name: field.name, type: field.type, pricePerHour: String(field.pricePerHour), openTime: field.openTime, closeTime: field.closeTime, photo: field.photo || '', facilities: field.facilities || '' }); setModalOpen(true); };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, pricePerHour: Number(form.pricePerHour) };
      if (editing) {
        await apiUpdateField(editing.id, payload);
        toast.success('Lapangan berhasil diperbarui!');
      } else {
        await apiCreateField(payload);
        toast.success('Lapangan berhasil ditambahkan!');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => { 
    if (confirm('Hapus lapangan ini?')) { 
      try {
        await apiDeleteField(id); 
        toast.success('Lapangan berhasil dihapus!');
        load(); 
      } catch (err) {
        toast.error(err.message);
      }
    } 
  };
  const toggle = async (id) => { await apiToggleMaintenance(id); load(); };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">Manajemen Lapangan</h1>
          <p className="mt-1 text-sm text-gray-500">Tambah, edit, dan atur maintenance lapangan Anda.</p>
        </div>
        <Button onClick={openCreate} className="flex items-center gap-2">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Tambah Lapangan
        </Button>
      </div>
      {loading ? <LoadingSpinner /> : (
        <div className="grid gap-4 md:grid-cols-2">
          {fields.map((field) => (
            <Card key={field.id} className="p-6">
              <div className="mb-4 flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{field.name}</h3>
                  <p className="text-sm text-gray-500">{FIELD_TYPE_LABELS[field.type]}</p>
                </div>
                <Badge className={getStatusColor(field.status)}>{field.status}</Badge>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-extrabold text-emerald-600">{formatCurrency(field.pricePerHour)}</span>
                <span className="text-sm font-medium text-gray-400">/ jam</span>
              </div>
              <p className="mt-2 text-xs text-gray-500">⏰ {field.openTime} - {field.closeTime}</p>
              <div className="mt-5 flex flex-wrap gap-2 border-t border-gray-100 pt-4">
                <Button size="sm" variant="secondary" onClick={() => openEdit(field)}>Edit</Button>
                <Button size="sm" variant="warning" onClick={() => toggle(field.id)}>{field.status === 'ACTIVE' ? 'Maintenance' : 'Aktifkan'}</Button>
                <Button size="sm" variant="danger" onClick={() => remove(field.id)}>Hapus</Button>
              </div>
            </Card>
          ))}
          {fields.length === 0 && (
            <div className="col-span-full rounded-2xl border border-dashed border-gray-300 p-12 text-center">
              <div className="text-4xl">🏟️</div>
              <h3 className="mt-3 font-bold text-gray-900">Belum ada lapangan</h3>
              <p className="mt-1 text-sm text-gray-500">Klik tombol "Tambah Lapangan" untuk mulai.</p>
            </div>
          )}
        </div>
      )}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Lapangan' : 'Tambah Lapangan'}>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-gray-700">Nama Lapangan</label>
            <input className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20" placeholder="Lapangan A" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-gray-700">Tipe Lapangan</label>
            <select className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>{fieldTypes.map((type) => <option key={type} value={type}>{FIELD_TYPE_LABELS[type]}</option>)}</select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-gray-700">Harga per Jam (Rp)</label>
            <input className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20" type="number" placeholder="100000" value={form.pricePerHour} onChange={(e) => setForm({ ...form, pricePerHour: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-gray-700">Jam Buka</label>
              <input className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20" type="time" value={form.openTime} onChange={(e) => setForm({ ...form, openTime: e.target.value })} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-gray-700">Jam Tutup</label>
              <input className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20" type="time" value={form.closeTime} onChange={(e) => setForm({ ...form, closeTime: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-gray-700">URL Foto (opsional)</label>
            <input className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20" placeholder="https://..." value={form.photo} onChange={(e) => setForm({ ...form, photo: e.target.value })} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-gray-700">Fasilitas</label>
            <input className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20" placeholder="WiFi, Parkir, Toilet (pisahkan koma)" value={form.facilities} onChange={(e) => setForm({ ...form, facilities: e.target.value })} />
          </div>
          <Button loading={saving} className="w-full py-3">{editing ? 'Simpan Perubahan' : 'Tambah Lapangan'}</Button>
        </form>
      </Modal>
    </div>
  );
}
