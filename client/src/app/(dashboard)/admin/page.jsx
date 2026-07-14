'use client';

import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Calendar, DollarSign, Wallet, TrendingUp } from 'lucide-react';
import Card from '@/components/ui/Card';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { apiAdminGetStats } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiAdminGetStats().then((res) => setStats(res.data)).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">Dashboard Mega Admin</h1>
        <p className="mt-1 text-sm text-gray-500">Statistik global seluruh platform ArenaHub.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600"><Calendar className="h-6 w-6" /></div>
            <div><p className="text-sm font-semibold text-gray-500">Total Booking</p><p className="text-2xl font-extrabold text-gray-900">{stats.totalBookings}</p></div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-100 text-gray-600"><DollarSign className="h-6 w-6" /></div>
            <div><p className="text-sm font-semibold text-gray-500">Gross Revenue</p><p className="text-2xl font-extrabold text-gray-900">{formatCurrency(stats.totalRevenue)}</p></div>
          </div>
        </Card>
        <Card className="p-6 border-emerald-100 bg-emerald-50/30">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600"><TrendingUp className="h-6 w-6" /></div>
            <div><p className="text-sm font-bold text-emerald-700">Platform Profit</p><p className="text-2xl font-extrabold text-emerald-600">{formatCurrency(stats.platformProfit)}</p></div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-50 text-purple-600"><Wallet className="h-6 w-6" /></div>
            <div><p className="text-sm font-semibold text-gray-500">Tenant Payout</p><p className="text-2xl font-extrabold text-gray-900">{formatCurrency(stats.tenantPayout)}</p></div>
          </div>
        </Card>
      </div>
      <Card className="p-6">
        <h2 className="mb-5 text-lg font-bold text-gray-900">Booking Harian</h2>
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.bookingsPerDay}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" fontSize={12} tick={{ fill: '#94a3b8' }} />
              <YAxis allowDecimals={false} tick={{ fill: '#94a3b8' }} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
              <Bar dataKey="count" fill="#10b981" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
