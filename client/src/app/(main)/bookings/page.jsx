'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import BookingCard from '@/components/BookingCard';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { apiGetMyBookings } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function MyBookingsPage() {
  const { user, loading: authLoading } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
  }, [authLoading, user, router]);

  useEffect(() => {
    if (user) apiGetMyBookings().then((res) => setBookings(res.data)).catch(console.error).finally(() => setLoading(false));
  }, [user]);

  if (authLoading || loading) return <LoadingSpinner />;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">Booking Saya</h1>
        <p className="mt-2 text-gray-500">Riwayat dan status pemesanan lapangan Anda.</p>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        {bookings.map((booking) => <BookingCard key={booking.id} booking={booking} />)}
      </div>
      {bookings.length === 0 && (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-16 text-center">
          <div className="text-5xl">📭</div>
          <h3 className="mt-4 text-lg font-bold text-gray-900">Belum ada booking</h3>
          <p className="mt-2 text-sm text-gray-500">Mulai cari venue dan booking lapangan favorit Anda.</p>
          <button onClick={() => router.push('/venues')} className="mt-6 inline-flex items-center rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700">Cari Venue</button>
        </div>
      )}
    </div>
  );
}
