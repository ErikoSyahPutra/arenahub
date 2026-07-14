'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { apiCancelBooking, apiGetBookingById, apiUpdatePaymentStatus, apiSyncXenditPayment } from '@/lib/api';
import { formatCurrency, formatDate, getStatusColor } from '@/lib/utils';

export default function BookingDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchBooking = () => {
    setLoading(true);
    apiGetBookingById(id).then((res) => setBooking(res.data)).catch((err) => setError(err.message)).finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchBooking();
  }, [id]);

  // Dummy pay function is no longer used for users since CASH is paid at cashier and QRIS via Xendit webhook.
  // Kept here just in case, but unused in the UI.
  const pay = async () => {
    setActionLoading(true);
    try {
      await apiUpdatePaymentStatus(booking.payment.id, 'SUCCESS');
      fetchBooking();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const syncPayment = async () => {
    setActionLoading(true);
    try {
      const res = await apiSyncXenditPayment(booking.id);
      if (res.data.status === 'SUCCESS') {
        toast.success('Pembayaran berhasil dikonfirmasi!');
      } else {
        toast.info(res.message || 'Status pembayaran belum dibayar.');
      }
      fetchBooking();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const cancel = async () => {
    if (!confirm('Batalkan booking ini?')) return;
    setActionLoading(true);
    try {
      await apiCancelBooking(id);
      fetchBooking();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <div className="p-12 text-center text-red-600">{error}</div>;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 print:py-0">
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          @page {
            margin-top: 0;
            margin-bottom: 0;
          }
          body {
            padding-top: 15mm;
            padding-bottom: 15mm;
          }
        }
      `}} />
      <button onClick={() => router.back()} className="mb-6 flex items-center gap-1 text-sm font-semibold text-emerald-600 transition hover:text-emerald-700 print:hidden">
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        Kembali
      </button>
      <Card className="overflow-hidden print:shadow-none print:border-none print:p-0">
        <div className="border-b border-gray-100 bg-gray-50/50 px-6 py-5 flex items-center justify-between print:hidden">
          <h1 className="text-xl font-extrabold text-gray-900">Detail Booking</h1>
          <Badge className={getStatusColor(booking.status)}>{booking.status}</Badge>
        </div>
        <div className="p-6 print:p-0">
          <div className="space-y-3 text-sm print:hidden">
            <div className="flex justify-between"><span className="text-gray-500">Lapangan</span><span className="font-semibold text-gray-900">{booking.field?.name}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Venue</span><span className="font-semibold text-gray-900">{booking.tenant?.name}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Tanggal</span><span className="font-semibold text-gray-900">{formatDate(booking.date)}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Jam</span><span className="font-semibold text-gray-900">{booking.startTime} - {booking.endTime}</span></div>
            <div className="flex justify-between rounded-xl bg-emerald-50 px-4 py-3 mt-2"><span className="font-bold text-emerald-800">Total</span><span className="text-lg font-extrabold text-emerald-600">{formatCurrency(booking.totalPrice)}</span></div>
            <div className="flex justify-between items-center"><span className="text-gray-500">Pembayaran</span><Badge className={getStatusColor(booking.payment?.status)}>{booking.payment?.status}</Badge></div>
          </div>

          {booking.status === 'PENDING' && (
            <div className="mt-6 flex flex-col gap-3">
              {booking.payment?.method === 'CASH' ? (
                <div className="rounded-xl bg-amber-50 p-4 text-center ring-1 ring-amber-200">
                  <p className="text-sm font-semibold text-amber-800">💵 Silakan lakukan pembayaran di kasir GOR sebelum mulai bermain.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {booking.payment?.paymentLink ? (
                    <a href={booking.payment.paymentLink} target="_blank" rel="noopener noreferrer" className="flex w-full items-center justify-center rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-sm transition-all hover:bg-emerald-700 hover:shadow-md">
                      Bayar dengan QRIS (Xendit)
                    </a>
                  ) : (
                    <p className="text-center text-sm text-red-500">Link pembayaran tidak tersedia.</p>
                  )}
                  <Button variant="outline" onClick={syncPayment} loading={actionLoading} className="w-full">
                    🔄 Cek Status Pembayaran
                  </Button>
                  <p className="text-xs text-center text-gray-400">Klik cek status jika Anda sudah membayar namun status belum berubah.</p>
                </div>
              )}
              <Button variant="outline" onClick={cancel} loading={actionLoading} className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700">Batalkan Pesanan</Button>
            </div>
          )}

          {booking.status === 'PAID' && (
            <div className="mt-8 border-t border-dashed border-gray-300 pt-6 print:mt-0 print:border-none print:pt-0">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-6 print:border-none print:bg-white print:p-6">
                <div className="mb-6 flex items-start justify-between border-b border-emerald-100 pb-4 print:border-gray-200">
                  <div>
                    <h3 className="text-lg font-extrabold text-emerald-800 print:text-gray-900">Bukti Booking Resmi</h3>
                    <p className="text-xs font-medium text-emerald-600 print:text-gray-500">ArenaHub.com</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500">ID Booking</p>
                    <p className="font-mono text-sm font-bold uppercase tracking-wider">{booking.id}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 print:text-xs">
                  <div>
                    <p className="text-gray-500">Pemesan</p>
                    <p className="font-bold text-gray-900">{booking.user?.name}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Venue</p>
                    <p className="font-bold text-gray-900">{booking.tenant?.name}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Jadwal Main</p>
                    <p className="font-bold text-gray-900">{formatDate(booking.date)}</p>
                    <p className="text-gray-700">{booking.startTime} - {booking.endTime}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Metode Pembayaran</p>
                    <p className="font-bold text-gray-900">{booking.payment?.method === 'CASH' ? 'Cash di Kasir' : 'QRIS (Xendit)'}</p>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-emerald-100 py-3 print:bg-gray-100">
                  <svg className="h-5 w-5 text-emerald-800 print:text-gray-800 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-sm font-bold text-emerald-800 print:text-gray-800">Tunjukkan bukti ini kepada petugas GOR</p>
                </div>
              </div>

              <Button onClick={() => window.print()} className="mt-6 w-full print:hidden">
                🖨️ Cetak / Simpan PDF
              </Button>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
