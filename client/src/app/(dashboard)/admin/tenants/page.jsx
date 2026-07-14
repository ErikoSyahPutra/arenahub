'use client';

import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { 
  apiAdminApproveTenant, 
  apiAdminGetTenants, 
  apiAdminRejectTenant, 
  apiAdminGetTenantDetails 
} from '@/lib/api';
import { formatCurrency, formatDate, getStatusColor } from '@/lib/utils';

const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000';
const protocol = rootDomain.includes('localhost') ? 'http' : 'https';

export default function AdminTenantsPage() {
  const [status, setStatus] = useState('');
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);

  // Detail View State
  const [selectedTenantDetails, setSelectedTenantDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const fetchTenants = () => {
    setLoading(true);
    apiAdminGetTenants(status)
      .then((res) => setTenants(res.data))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { 
    fetchTenants(); 
  }, [status]);

  const approve = async (id, e) => { 
    if (e) e.stopPropagation(); // Prevent opening detail view
    try {
      await apiAdminApproveTenant(id); 
      toast.success('Pendaftaran GOR disetujui!');
      fetchTenants(); 
      if (selectedTenantDetails && selectedTenantDetails.tenant.id === id) {
        refreshDetails(id);
      }
    } catch (err) {
      toast.error(err.message);
    }
  };
  
  const reject = async (id, e) => { 
    if (e) e.stopPropagation(); // Prevent opening detail view
    try {
      await apiAdminRejectTenant(id); 
      toast.info('Pendaftaran GOR ditolak.');
      fetchTenants(); 
      if (selectedTenantDetails && selectedTenantDetails.tenant.id === id) {
        refreshDetails(id);
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleOpenDetails = async (tenantId) => {
    setDetailsLoading(true);
    try {
      const res = await apiAdminGetTenantDetails(tenantId);
      setSelectedTenantDetails(res.data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDetailsLoading(false);
    }
  };

  const refreshDetails = async (tenantId) => {
    try {
      const res = await apiAdminGetTenantDetails(tenantId);
      setSelectedTenantDetails(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  if (detailsLoading) {
    return <div className="py-20 flex justify-center"><LoadingSpinner /></div>;
  }

  // 1. Render Full-Page GOR Details View
  if (selectedTenantDetails) {
    const { tenant, fields, bookings, stats } = selectedTenantDetails;
    return (
      <div className="space-y-6 animate-fade-in-up">
        {/* Header / Navigation */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-gray-200 pb-4">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setSelectedTenantDetails(null)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors shadow-sm"
              title="Kembali ke Daftar GOR"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
              </svg>
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black text-gray-900">{tenant.name}</h1>
                <Badge className={getStatusColor(tenant.status)}>{tenant.status}</Badge>
              </div>
              <p className="text-xs text-gray-500 mt-1">Detail rincian, inventaris lapangan, dan seluruh pemesanan GOR.</p>
            </div>
          </div>
          
          {tenant.status === 'PENDING' && (
            <div className="flex gap-2">
              <Button 
                onClick={(e) => approve(tenant.id, e)} 
                className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-500/10 px-5 py-2.5"
              >
                Setujui
              </Button>
              <Button 
                variant="danger" 
                onClick={(e) => reject(tenant.id, e)}
                className="px-5 py-2.5"
              >
                Tolak
              </Button>
            </div>
          )}
        </div>

        {/* Top Financial Dashboard Row */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="p-5 border-gray-100 shadow-sm bg-white">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Gross Revenue GOR</p>
            <p className="text-2xl font-black text-gray-900 mt-1">{formatCurrency(stats.grossRevenue)}</p>
          </Card>
          <Card className="p-5 border-emerald-100 bg-emerald-50/10 shadow-sm">
            <p className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Bagi Hasil Platform (10%)</p>
            <p className="text-2xl font-black text-emerald-600 mt-1">{formatCurrency(stats.commission)}</p>
          </Card>
          <Card className="p-5 border-blue-100 bg-blue-50/10 shadow-sm">
            <p className="text-xs font-bold text-blue-700 uppercase tracking-wider">Bersih Tenant (90%)</p>
            <p className="text-2xl font-black text-blue-600 mt-1">{formatCurrency(stats.netRevenue)}</p>
          </Card>
          <Card className="p-5 border-gray-100 shadow-sm bg-white">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Bookings</p>
            <p className="text-2xl font-black text-gray-900 mt-1">{stats.totalBookings} Pesanan</p>
          </Card>
        </div>

        {/* Dynamic Split Layout */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left Column: GOR Profile Info & Fields */}
          <div className="lg:col-span-1 space-y-6">
            {/* GOR Profile */}
            <Card className="p-6 border-gray-100 shadow-sm bg-white space-y-4">
              <h3 className="font-bold text-gray-900 border-b border-gray-50 pb-2">Profil GOR</h3>
              
              <div className="space-y-3.5 text-sm">
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Owner / Pengelola</p>
                  <p className="font-bold text-gray-700 mt-0.5">{tenant.owner?.name}</p>
                  <p className="text-gray-500 text-xs">{tenant.owner?.email}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Alamat Lengkap</p>
                  <p className="text-gray-600 mt-0.5">{tenant.address}</p>
                </div>
                {tenant.slug && (
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Alamat Subdomain</p>
                    <a 
                      href={`${protocol}://${tenant.slug}.${rootDomain}`} 
                      target="_blank" 
                      rel="noreferrer" 
                      className="text-emerald-600 font-bold hover:underline block mt-0.5 text-xs"
                    >
                      {protocol}://{tenant.slug}.{rootDomain}
                    </a>
                  </div>
                )}
                {tenant.description && (
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Deskripsi</p>
                    <p className="text-gray-500 text-xs mt-0.5 leading-relaxed">{tenant.description}</p>
                  </div>
                )}
              </div>
            </Card>

            {/* Fields list */}
            <Card className="p-6 border-gray-100 shadow-sm bg-white space-y-4">
              <h3 className="font-bold text-gray-900 border-b border-gray-50 pb-2">Daftar Lapangan ({fields.length})</h3>
              
              <div className="space-y-3.5">
                {fields.map(field => (
                  <div key={field.id} className="flex items-center justify-between border-b border-gray-50 pb-3.5 last:border-b-0 last:pb-0">
                    <div>
                      <p className="font-bold text-gray-900 text-sm">{field.name}</p>
                      <p className="text-xs text-gray-500 font-medium mt-0.5">⏰ {field.openTime} - {field.closeTime}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-extrabold text-emerald-600">{formatCurrency(field.pricePerHour)}</p>
                      <Badge className="text-[9px] scale-90 origin-right mt-0.5">{field.type}</Badge>
                    </div>
                  </div>
                ))}
                {fields.length === 0 && (
                  <p className="text-center text-xs text-gray-400 py-6">Belum ada lapangan didaftarkan.</p>
                )}
              </div>
            </Card>
          </div>

          {/* Right Column: Full Booking History */}
          <div className="lg:col-span-2">
            <Card className="p-6 border-gray-100 shadow-sm bg-white h-full flex flex-col">
              <h3 className="font-bold text-gray-900 border-b border-gray-50 pb-2 mb-4 shrink-0">Riwayat Pesanan Masuk ({bookings.length})</h3>
              
              <div className="flex-1 overflow-y-auto space-y-3.5 pr-1 max-h-[65vh]">
                {bookings.map(booking => (
                  <Card key={booking.id} className="p-4 bg-gray-50/50 border-gray-100 hover:border-gray-200 transition-colors">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-gray-900">{booking.field?.name || 'Lapangan'}</span>
                          <Badge className={`text-[10px] ${getStatusColor(booking.status)}`}>{booking.status}</Badge>
                        </div>
                        <p className="text-xs text-gray-600">👤 {booking.user?.name} ({booking.user?.email})</p>
                        <p className="text-xs text-gray-500">📅 {formatDate(booking.date)} • ⏰ {booking.startTime} - {booking.endTime}</p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Metode: {booking.paymentMethod === 'CASH' ? '💵 Cash / Tunai' : '📱 QRIS (Xendit)'}</p>
                      </div>
                      <div className="text-right sm:self-center">
                        <span className="text-lg font-black text-emerald-600">{formatCurrency(booking.totalPrice)}</span>
                      </div>
                    </div>
                  </Card>
                ))}
                {bookings.length === 0 && (
                  <div className="py-24 text-center text-sm text-gray-400">Belum ada riwayat pesanan pelanggan.</div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // 2. Render GOR Tenants List View
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">Kelola Tenant</h1>
          <p className="mt-1 text-sm text-gray-500">Approve pendaftaran GOR baru atau klik kartu untuk rincian data GOR.</p>
        </div>
        <select 
          className="rounded-xl border border-gray-200 px-4 py-3 text-sm font-medium outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 bg-white" 
          value={status} 
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">Semua Status</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {tenants.map((tenant) => (
            <Card 
              key={tenant.id} 
              onClick={() => handleOpenDetails(tenant.id)}
              className="p-5 sm:p-6 cursor-pointer hover:border-emerald-200 hover:shadow-md transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="mb-2 flex items-start justify-between gap-2">
                  <h3 className="font-bold text-gray-900 hover:text-emerald-600 transition-colors">{tenant.name}</h3>
                  <Badge className={getStatusColor(tenant.status)}>{tenant.status}</Badge>
                </div>
                
                <p className="text-xs text-gray-400 flex items-center gap-1">
                  <svg className="h-3.5 w-3.5 text-gray-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25s-7.5-4.108-7.5-11.25a7.5 7.5 0 1115 0z" />
                  </svg>
                  {tenant.address}
                </p>
                
                <p className="mt-2 text-xs text-gray-500">Owner: <span className="font-semibold text-gray-700">{tenant.owner?.name}</span> ({tenant.owner?.email})</p>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-50 flex items-center justify-between">
                <div className="flex gap-4 text-xs text-gray-400 font-medium">
                  <span className="flex items-center gap-1">
                    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <rect x="3" y="3" width="18" height="18" rx="5" />
                      <path strokeLinecap="round" d="M12 3v18M3 12h18" />
                    </svg>
                    {tenant._count?.fields || 0} Lapangan
                  </span>
                  <span className="flex items-center gap-1">
                    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <rect x="3" y="4" width="18" height="16" rx="4" />
                      <path strokeLinecap="round" d="M16 2v4M8 2v4M3 9h18" />
                    </svg>
                    {tenant._count?.bookings || 0} Booking
                  </span>
                </div>

                {tenant.status === 'PENDING' && (
                  <div className="flex gap-1.5 shrink-0">
                    <Button 
                      size="sm" 
                      onClick={(e) => approve(tenant.id, e)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-500/10 py-1.5 px-3"
                    >
                      Setujui
                    </Button>
                    <Button 
                      size="sm" 
                      variant="danger" 
                      onClick={(e) => reject(tenant.id, e)}
                      className="py-1.5 px-3"
                    >
                      Tolak
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          ))}

          {tenants.length === 0 && (
            <div className="col-span-full rounded-2xl border border-dashed border-gray-300 p-12 text-center">
              <svg className="mx-auto h-12 w-12 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" />
              </svg>
              <h3 className="mt-3 font-bold text-gray-900">Tidak ada GOR</h3>
              <p className="mt-1 text-sm text-gray-500">Belum ada GOR yang sesuai dengan status filter.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
