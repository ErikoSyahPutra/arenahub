'use client';

import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import Modal from '@/components/ui/Modal';
import { apiCancelBooking, apiGetTenantBookings, apiUpdateBookingDetails, apiUpdatePaymentStatus } from '@/lib/api';
import { formatCurrency, formatDate, getStatusColor } from '@/lib/utils';

const TIME_OPTIONS = [
  '06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00', '23:00'
];

export default function TenantBookingsPage() {
  const [date, setDate] = useState('');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Edit Modal State
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingBooking, setEditingBooking] = useState(null);
  const [editForm, setEditForm] = useState({ date: '', startTime: '', endTime: '' });
  const [savingEdit, setSavingEdit] = useState(false);

  const load = () => {
    setLoading(true);
    apiGetTenantBookings(date)
      .then((res) => setBookings(res.data))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [date]);

  const cancel = async (id) => {
    if (!confirm('Batalkan booking ini? User akan dinotifikasi dan payment jadi FAILED.')) return;
    try {
      await apiCancelBooking(id);
      toast.success('Pemesanan berhasil dibatalkan.');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const confirmCashPayment = async (paymentId) => {
    if (!confirm('Konfirmasi bahwa penyewa telah membayar tunai (Cash) di kasir GOR?')) return;
    try {
      await apiUpdatePaymentStatus(paymentId, 'SUCCESS');
      toast.success('Pembayaran tunai berhasil dikonfirmasi lunas!');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const openEditModal = (booking) => {
    setEditingBooking(booking);
    setEditForm({
      date: booking.date,
      startTime: booking.startTime,
      endTime: booking.endTime
    });
    setIsEditOpen(true);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setSavingEdit(true);
    try {
      if (editForm.startTime >= editForm.endTime) {
        throw new Error('Jam mulai harus lebih awal dari jam selesai.');
      }
      await apiUpdateBookingDetails(editingBooking.id, editForm);
      toast.success('Jadwal booking berhasil diperbarui!');
      setIsEditOpen(false);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">Booking Masuk</h1>
          <p className="mt-1 text-sm text-gray-500">Jadwal dan daftar booking tenant Anda.</p>
        </div>
        <div className="flex items-center gap-2">
          <input 
            className="rounded-xl border border-gray-200 px-4 py-3 text-sm font-medium outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 bg-white" 
            type="date" 
            value={date} 
            onChange={(e) => setDate(e.target.value)} 
          />
          {date && (
            <Button 
              variant="secondary" 
              onClick={() => setDate('')} 
              className="py-3.5 px-4 text-xs font-bold shrink-0 h-[46px]"
            >
              Semua Tanggal
            </Button>
          )}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="space-y-3">
          {bookings.map((booking) => (
            <Card key={booking.id} className="p-5 sm:p-6">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-gray-900">{booking.field?.name}</h3>
                    <Badge className={getStatusColor(booking.status)}>{booking.status}</Badge>
                  </div>
                  
                  <div className="grid gap-x-6 gap-y-1 text-sm text-gray-500 sm:grid-cols-2 md:grid-cols-3">
                    <p className="flex items-center">
                      <svg className="h-4 w-4 text-gray-400 shrink-0 mr-1.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                      </svg>
                      {booking.user?.name} ({booking.user?.email})
                    </p>
                    <p className="flex items-center">
                      <svg className="h-4 w-4 text-gray-400 shrink-0 mr-1.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <rect x="3" y="4" width="18" height="16" rx="4" />
                        <path strokeLinecap="round" d="M16 2v4M8 2v4M3 9h18" />
                      </svg>
                      {formatDate(booking.date)}
                    </p>
                    <p className="flex items-center">
                      <svg className="h-4 w-4 text-gray-400 shrink-0 mr-1.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <circle cx="12" cy="12" r="9" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 7v5l3 2" />
                      </svg>
                      {booking.startTime} - {booking.endTime}
                    </p>
                    <p className="flex items-center">
                      <svg className="h-4 w-4 text-gray-400 shrink-0 mr-1.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <rect x="3" y="5" width="18" height="14" rx="3" />
                        <path strokeLinecap="round" d="M3 10h18M7 15h.01M11 15h2" />
                      </svg>
                      Metode: &nbsp;<span className="font-semibold text-gray-700">{booking.paymentMethod === 'CASH' ? '💵 Cash / Tunai' : '📱 QRIS (Xendit)'}</span>
                    </p>
                    <p className="flex items-center">
                      <svg className="h-4 w-4 text-gray-400 shrink-0 mr-1.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879-.659c1.171-.879 3.07-.879 4.242 0 1.172.879 1.172 2.303 0 3.182C13.5 22 11.5 22 10.5 21.182M12 6.5c-1.25-.8-3-.8-4 0M12 6.5a2.5 2.5 0 115 0c0 .9-.5 1.5-1.5 2M12 18H9m3 0h3" />
                      </svg>
                      Status Bayar: <Badge className={`ml-1.5 text-[10px] ${getStatusColor(booking.payment?.status)}`}>{booking.payment?.status || 'PENDING'}</Badge>
                    </p>
                  </div>
                  
                  <p className="text-lg font-extrabold text-emerald-600">{formatCurrency(booking.totalPrice)}</p>
                </div>
                
                {booking.status !== 'CANCELLED' && (
                  <div className="flex flex-wrap items-center gap-2 self-start lg:self-center">
                    {/* Cash Payment Confirmation button */}
                    {booking.status === 'PENDING' && booking.paymentMethod === 'CASH' && booking.payment?.status !== 'SUCCESS' && (
                      <Button 
                        size="sm" 
                        variant="primary" 
                        onClick={() => confirmCashPayment(booking.payment.id)} 
                        className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-500/10 flex items-center"
                      >
                        <svg className="h-4 w-4 mr-1.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                        </svg>
                        Konfirmasi Lunas
                      </Button>
                    )}
                    
                    <Button 
                      size="sm" 
                      variant="secondary" 
                      onClick={() => openEditModal(booking)}
                      className="flex items-center"
                    >
                      <svg className="h-4 w-4 mr-1.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
                      </svg>
                      Edit Jadwal
                    </Button>
                    
                    <Button 
                      size="sm" 
                      variant="danger" 
                      onClick={() => cancel(booking.id)}
                    >
                      Batalkan
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          ))}
          
          {bookings.length === 0 && (
            <div className="rounded-2xl border border-dashed border-gray-300 p-12 text-center">
              <svg className="mx-auto h-12 w-12 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 3.75H6.912a2.25 2.25 0 00-2.15 1.588L2.35 13.177a2.25 2.25 0 00-.1.661V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18v-4.162c0-.224-.034-.447-.1-.661L19.24 5.338a2.25 2.25 0 00-2.15-1.588H15M9 3.75h6M9 3.75v3.75m6-3.75v3.75M9 7.5h6m-9 6h12m-9 3h6" />
              </svg>
              <h3 className="mt-3 font-bold text-gray-900">Tidak ada booking</h3>
              <p className="mt-1 text-sm text-gray-500">Belum ada booking untuk tanggal yang dipilih.</p>
            </div>
          )}
        </div>
      )}

      {/* Edit Booking Details Modal */}
      <Modal 
        isOpen={isEditOpen} 
        onClose={() => setIsEditOpen(false)} 
        title="Ubah Jadwal Booking Lapangan"
      >
        {editingBooking && (
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div>
              <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Lapangan</p>
              <p className="text-sm font-bold text-gray-900">{editingBooking.field?.name}</p>
              <p className="text-xs text-gray-500 mt-0.5">Pemesan: {editingBooking.user?.name}</p>
            </div>
            
            <hr className="border-gray-100" />
            
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-gray-700">Tanggal Main</label>
              <input 
                type="date" 
                value={editForm.date} 
                onChange={(e) => setEditForm({ ...editForm, date: e.target.value })} 
                className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                required
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">Jam Mulai</label>
                <select 
                  value={editForm.startTime} 
                  onChange={(e) => setEditForm({ ...editForm, startTime: e.target.value })} 
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 bg-white"
                  required
                >
                  {TIME_OPTIONS.map(time => (
                    <option key={time} value={time}>{time}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">Jam Selesai</label>
                <select 
                  value={editForm.endTime} 
                  onChange={(e) => setEditForm({ ...editForm, endTime: e.target.value })} 
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 bg-white"
                  required
                >
                  {TIME_OPTIONS.map(time => (
                    <option key={time} value={time}>{time}</option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="pt-4 flex justify-end gap-3">
              <Button 
                type="button" 
                variant="secondary" 
                onClick={() => setIsEditOpen(false)}
              >
                Batal
              </Button>
              <Button 
                type="submit" 
                loading={savingEdit}
              >
                Simpan Perubahan
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
