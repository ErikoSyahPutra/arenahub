'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import TimeSlotPicker from '@/components/TimeSlotPicker';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { apiCheckAvailability, apiCreateBooking, apiGetFieldById, apiGetEquipmentsByTenant } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { FIELD_TYPE_LABELS, formatCurrency, getStatusColor } from '@/lib/utils';

export default function FieldDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [field, setField] = useState(null);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [bookedSlots, setBookedSlots] = useState([]);
  const [selectedSlots, setSelectedSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [equipments, setEquipments] = useState([]);
  const [selectedEquipments, setSelectedEquipments] = useState({});
  const [paymentMethod, setPaymentMethod] = useState('QRIS_XENDIT');

  useEffect(() => {
    apiGetFieldById(id)
      .then((res) => {
        setField(res.data);
        if (res.data?.tenantId) {
          apiGetEquipmentsByTenant(res.data.tenantId).then(eqRes => setEquipments(eqRes.data)).catch(console.error);
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!id || !date) return;
    apiCheckAvailability(id, date).then((res) => setBookedSlots(res.data.bookedSlots)).catch(console.error);
    setSelectedSlots([]);
  }, [id, date]);

  const toggleSlot = (slot) => {
    setSelectedSlots((prev) => {
      const exists = prev.some((item) => item.start === slot.start);
      if (exists) return prev.filter((item) => item.start !== slot.start);
      if (prev.length > 0) {
        const sorted = [...prev].sort((a, b) => a.start.localeCompare(b.start));
        if (slot.start !== sorted[sorted.length - 1].end && slot.end !== sorted[0].start) return prev;
      }
      return [...prev, slot];
    });
  };

  const sortedSlots = [...selectedSlots].sort((a, b) => a.start.localeCompare(b.start));
  
  let equipmentCost = 0;
  const equipmentsArray = [];
  Object.keys(selectedEquipments).forEach(eqId => {
    const qty = selectedEquipments[eqId];
    if (qty > 0) {
      const eq = equipments.find(e => e.id === eqId);
      if (eq) {
        equipmentCost += (Number(eq.price) * qty);
        equipmentsArray.push({ equipmentId: eqId, quantity: qty, name: eq.name, price: eq.price });
      }
    }
  });

  const info = sortedSlots.length ? {
    startTime: sortedSlots[0].start,
    endTime: sortedSlots[sortedSlots.length - 1].end,
    hours: sortedSlots.length,
    fieldTotal: sortedSlots.length * Number(field?.pricePerHour || 0),
    equipmentCost,
    total: (sortedSlots.length * Number(field?.pricePerHour || 0)) + equipmentCost,
    equipmentsArray,
  } : null;

  const book = async () => {
    if (!user) return router.push('/login');
    if (user.role !== 'USER') {
      setError('Hanya akun USER yang dapat melakukan booking.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const payload = { 
        fieldId: id, 
        date, 
        startTime: info.startTime, 
        endTime: info.endTime,
        paymentMethod,
        equipments: info.equipmentsArray.map(eq => ({ equipmentId: eq.equipmentId, quantity: eq.quantity }))
      };
      const res = await apiCreateBooking(payload);
      router.push(`/bookings/${res.data.booking.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!field) return <div className="p-12 text-center text-red-600">{error || 'Lapangan tidak ditemukan.'}</div>;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Hero Image */}
          <div className="overflow-hidden rounded-3xl">
            {field.photo ? (
              <img src={field.photo} alt={field.name} className="h-56 w-full object-cover sm:h-72" />
            ) : (
              <div className="flex h-56 items-center justify-center bg-gradient-to-br from-gray-800 to-gray-900 text-7xl sm:h-72">🏟️</div>
            )}
          </div>

          {/* Field Info */}
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">{field.name}</h1>
              <Badge className={getStatusColor(field.status)}>{field.status}</Badge>
            </div>
            <p className="mt-2 text-gray-500">{field.tenant?.name} • 📍 {field.tenant?.address}</p>
            <p className="mt-1 text-sm text-gray-500">{FIELD_TYPE_LABELS[field.type]} • Jam operasional {field.openTime} - {field.closeTime}</p>
            <p className="mt-3 text-2xl font-extrabold text-emerald-600">{formatCurrency(field.pricePerHour)} <span className="text-base font-medium text-gray-400">/ jam</span></p>
          </div>

          {/* Facilities */}
          {field.facilities && (
            <Card className="p-6">
              <h3 className="mb-3 font-bold text-gray-900">🏢 Fasilitas</h3>
              <div className="flex flex-wrap gap-2">
                {field.facilities.split(',').map((f, i) => (
                  <span key={i} className="rounded-xl bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-700">{f.trim()}</span>
                ))}
              </div>
            </Card>
          )}

          {/* Date & Time Picker */}
          <Card className="p-6">
            <label className="mb-2 block text-sm font-bold text-gray-700">Pilih Tanggal</label>
            <input type="date" min={new Date().toISOString().slice(0, 10)} value={date} onChange={(e) => setDate(e.target.value)} className="mb-6 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm font-medium outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 sm:w-auto" />
            {field.status === 'MAINTENANCE' ? <p className="rounded-xl bg-amber-50 p-4 text-sm font-medium text-amber-700 ring-1 ring-amber-100">⚠️ Lapangan sedang maintenance dan tidak bisa dibooking.</p> : <TimeSlotPicker field={field} bookedSlots={bookedSlots} selectedSlots={selectedSlots} onToggleSlot={toggleSlot} />}
            {error && <p className="mt-4 text-sm font-medium text-red-600">{error}</p>}
          </Card>

          {/* Equipment Picker */}
          {equipments.length > 0 && (
            <Card className="p-6">
              <h3 className="mb-2 text-lg font-bold text-gray-900">Sewa Peralatan</h3>
              <p className="mb-6 text-sm text-gray-500">Tambahan opsional untuk melengkapi sesi olahraga Anda.</p>
              <div className="space-y-4">
                {equipments.map((eq) => (
                  <div key={eq.id} className="flex items-center justify-between rounded-xl border border-gray-100 bg-gray-50/50 p-4">
                    <div>
                      <h4 className="font-bold text-gray-900">{eq.name}</h4>
                      <p className="text-sm text-gray-500">Rp {parseInt(eq.price).toLocaleString('id-ID')} / sesi • Stok: {eq.stock}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={() => setSelectedEquipments(p => ({ ...p, [eq.id]: Math.max(0, (p[eq.id] || 0) - 1) }))}
                        className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-gray-600 shadow-sm ring-1 ring-gray-200 transition hover:bg-gray-50 active:scale-95"
                      >-</button>
                      <span className="w-6 text-center text-sm font-bold text-gray-900">{selectedEquipments[eq.id] || 0}</span>
                      <button 
                        onClick={() => setSelectedEquipments(p => ({ ...p, [eq.id]: Math.min(eq.stock, (p[eq.id] || 0) + 1) }))}
                        className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm transition hover:bg-emerald-700 active:scale-95"
                      >+</button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* Checkout Sidebar */}
        <Card className="h-fit p-6 lg:sticky lg:top-24">
          <h2 className="mb-5 text-lg font-extrabold text-gray-900">Ringkasan Booking</h2>
          {!info ? <p className="text-sm text-gray-400">Pilih slot jam terlebih dahulu.</p> : (
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">Lapangan</span><span className="font-semibold text-right w-1/2 line-clamp-1">{field.name}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Tanggal</span><span className="font-semibold">{date}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Jam ({info.hours}j)</span><span className="font-semibold">{info.startTime} - {info.endTime}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Sewa Lapangan</span><span className="font-semibold">{formatCurrency(info.fieldTotal)}</span></div>
              
              {info.equipmentsArray.length > 0 && (
                <>
                  <div className="my-2 border-t border-dashed border-gray-200"></div>
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Peralatan</p>
                  {info.equipmentsArray.map(eq => (
                    <div key={eq.equipmentId} className="flex justify-between">
                      <span className="text-gray-500">{eq.name} (x{eq.quantity})</span>
                      <span className="font-semibold">{formatCurrency(Number(eq.price) * eq.quantity)}</span>
                    </div>
                  ))}
                </>
              )}

              <div className="flex justify-between rounded-xl bg-emerald-50 px-4 py-3 mt-2"><span className="font-bold text-emerald-800">Total</span><span className="text-lg font-extrabold text-emerald-600">{formatCurrency(info.total)}</span></div>
              
              <div className="pt-4">
                <p className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-400">Metode Pembayaran</p>
                <div className="grid grid-cols-2 gap-3">
                  <label className={`flex cursor-pointer flex-col items-center rounded-xl border-2 p-3 text-center transition-all ${paymentMethod === 'CASH' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-gray-200 text-gray-500 hover:border-emerald-200'}`}>
                    <input type="radio" name="paymentMethod" value="CASH" checked={paymentMethod === 'CASH'} onChange={() => setPaymentMethod('CASH')} className="sr-only" />
                    <span className="text-sm font-bold">💵 Cash</span>
                    <span className="text-[11px] opacity-70 mt-0.5">Bayar di GOR</span>
                  </label>
                  <label className={`flex cursor-pointer flex-col items-center rounded-xl border-2 p-3 text-center transition-all ${paymentMethod === 'QRIS_XENDIT' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-gray-200 text-gray-500 hover:border-emerald-200'}`}>
                    <input type="radio" name="paymentMethod" value="QRIS_XENDIT" checked={paymentMethod === 'QRIS_XENDIT'} onChange={() => setPaymentMethod('QRIS_XENDIT')} className="sr-only" />
                    <span className="text-sm font-bold">📱 QRIS</span>
                    <span className="text-[11px] opacity-70 mt-0.5">Otomatis (Xendit)</span>
                  </label>
                </div>
              </div>

              <Button onClick={book} loading={submitting} className="w-full mt-4 py-3">Bayar Sekarang</Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
