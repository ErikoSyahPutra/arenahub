# ==============================================================
#  SewaTempat CLIENT -- Next.js Frontend File Generator
#  Usage:
#    powershell -ExecutionPolicy Bypass -File create_sewatempat_client.ps1
# ==============================================================

$ErrorActionPreference = "Stop"
$root = "E:\ZedProject\SewaTempat\client"

function New-Dir([string]$path) {
    New-Item -ItemType Directory -Force -Path $path | Out-Null
}

function Write-File {
    param([string]$Path, [string]$Content)
    $utf8NoBom = New-Object System.Text.UTF8Encoding $false
    [System.IO.File]::WriteAllText($Path, $Content, $utf8NoBom)
    Write-Host "  [OK]  $Path" -ForegroundColor Green
}

Write-Host ""
Write-Host "==================================================" -ForegroundColor Yellow
Write-Host "   SewaTempat CLIENT - Frontend Generator" -ForegroundColor Yellow
Write-Host "==================================================" -ForegroundColor Yellow
Write-Host ""
Write-Host "[1/2] Creating directory structure..." -ForegroundColor Cyan

New-Dir $root
New-Dir "$root\src"
New-Dir "$root\src\app"
New-Dir "$root\src\app\(auth)"
New-Dir "$root\src\app\(auth)\login"
New-Dir "$root\src\app\(auth)\register"
New-Dir "$root\src\app\(dashboard)"
New-Dir "$root\src\app\(dashboard)\admin"
New-Dir "$root\src\app\(dashboard)\admin\tenants"
New-Dir "$root\src\app\(dashboard)\tenant"
New-Dir "$root\src\app\(dashboard)\tenant\fields"
New-Dir "$root\src\app\(dashboard)\tenant\bookings"
New-Dir "$root\src\app\(main)"
New-Dir "$root\src\app\(main)\venues"
New-Dir "$root\src\app\(main)\venues\[id]"
New-Dir "$root\src\app\(main)\fields\[id]"
New-Dir "$root\src\app\(main)\bookings"
New-Dir "$root\src\app\(main)\bookings\[id]"
New-Dir "$root\src\components"
New-Dir "$root\src\components\ui"
New-Dir "$root\src\lib"
New-Dir "$root\src\styles"
New-Dir "$root\public"

Write-Host "      Done - all directories are ready." -ForegroundColor Green
Write-Host ""
Write-Host "[2/2] Writing all frontend files..." -ForegroundColor Cyan
Write-Host ""

# ==============================================================
# FILE 1 - package.json
# ==============================================================
$content = @'
{
  "name": "sewatempat-client",
  "version": "1.0.0",
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  },
  "dependencies": {
    "next": "14.2.3",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "recharts": "^2.12.7"
  },
  "devDependencies": {
    "autoprefixer": "^10.4.19",
    "postcss": "^8.4.38",
    "tailwindcss": "^3.4.4"
  }
}
'@
Write-File "$root\package.json" $content

# ==============================================================
# FILE 2 - next.config.js
# ==============================================================
$content = @'
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
      { protocol: 'http', hostname: '**' },
    ],
  },
};

module.exports = nextConfig;
'@
Write-File "$root\next.config.js" $content

# ==============================================================
# FILE 3 - tailwind.config.js
# ==============================================================
$content = @'
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0fdf4',
          100: '#dcfce7',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          900: '#14532d',
        },
      },
    },
  },
  plugins: [],
};
'@
Write-File "$root\tailwind.config.js" $content

# ==============================================================
# FILE 4 - postcss.config.js
# ==============================================================
$content = @'
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
'@
Write-File "$root\postcss.config.js" $content

# ==============================================================
# FILE 5 - .env.local.example
# ==============================================================
$content = @'
NEXT_PUBLIC_API_URL=http://localhost:5000
'@
Write-File "$root\.env.local.example" $content

# ==============================================================
# FILE 6 - src/styles/globals.css
# ==============================================================
$content = @'
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }
  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    background-color: #f9fafb;
    color: #111827;
  }
}
'@
Write-File "$root\src\styles\globals.css" $content

# ==============================================================
# FILE 7 - src/lib/utils.js
# ==============================================================
$content = @'
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
};

export const formatDate = (dateStr) => {
  return new Date(dateStr).toLocaleDateString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

export const formatTime = (timeStr) => timeStr;

export const getStatusColor = (status) => {
  const map = {
    PENDING: 'bg-yellow-100 text-yellow-800',
    PAID: 'bg-green-100 text-green-800',
    CANCELLED: 'bg-red-100 text-red-800',
    ACTIVE: 'bg-green-100 text-green-800',
    MAINTENANCE: 'bg-orange-100 text-orange-800',
    APPROVED: 'bg-green-100 text-green-800',
    REJECTED: 'bg-red-100 text-red-800',
    SUCCESS: 'bg-green-100 text-green-800',
    FAILED: 'bg-red-100 text-red-800',
    REFUNDED: 'bg-purple-100 text-purple-800',
  };
  return map[status] || 'bg-gray-100 text-gray-800';
};

export const FIELD_TYPE_LABELS = {
  FUTSAL: '⚽ Futsal',
  BADMINTON: '🏸 Badminton',
  BILLIARD: '🎱 Billiard',
  BASKETBALL: '🏀 Basketball',
  VOLLEYBALL: '🏐 Volleyball',
};

export const generateTimeSlots = (openTime, closeTime) => {
  const slots = [];
  const [openH] = openTime.split(':').map(Number);
  const [closeH] = closeTime.split(':').map(Number);
  for (let h = openH; h < closeH; h++) {
    const start = `${String(h).padStart(2, '0')}:00`;
    const end = `${String(h + 1).padStart(2, '0')}:00`;
    slots.push({ start, end, label: `${start} - ${end}` });
  }
  return slots;
};

export const isSlotBooked = (slot, bookedSlots) => {
  return bookedSlots.some(
    (b) => !(slot.end <= b.startTime || slot.start >= b.endTime)
  );
};
'@
Write-File "$root\src\lib\utils.js" $content

# ==============================================================
# FILE 8 - src/lib/api.js
# ==============================================================
$content = @'
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const getToken = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('token');
  }
  return null;
};

const buildHeaders = (withAuth = true, extra = {}) => {
  const headers = { 'Content-Type': 'application/json', ...extra };
  if (withAuth) {
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

const request = async (method, path, body = null, withAuth = true) => {
  const options = {
    method,
    headers: buildHeaders(withAuth),
  };
  if (body) options.body = JSON.stringify(body);

  const res = await fetch(`${API_URL}${path}`, options);
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Request failed');
  }
  return data;
};

// Auth
export const apiRegister = (body) => request('POST', '/api/auth/register', body, false);
export const apiLogin = (body) => request('POST', '/api/auth/login', body, false);
export const apiGetMe = () => request('GET', '/api/auth/me');

// Tenants (public)
export const apiGetTenants = (search = '') =>
  request('GET', `/api/tenants${search ? `?search=${encodeURIComponent(search)}` : ''}`, null, false);
export const apiGetTenantById = (id) => request('GET', `/api/tenants/${id}`, null, false);
export const apiGetMyTenant = () => request('GET', '/api/tenants/my');
export const apiGetMyTenantStats = () => request('GET', '/api/tenants/my/stats');
export const apiRegisterTenant = (body) => request('POST', '/api/tenants/register', body);
export const apiUpdateMyTenant = (body) => request('PUT', '/api/tenants/my', body);

// Admin
export const apiAdminGetTenants = (status = '') =>
  request('GET', `/api/admin/tenants${status ? `?status=${status}` : ''}`);
export const apiAdminApproveTenant = (id) => request('PATCH', `/api/admin/tenants/${id}/approve`, {});
export const apiAdminRejectTenant = (id) => request('PATCH', `/api/admin/tenants/${id}/reject`, {});
export const apiAdminGetStats = () => request('GET', '/api/admin/stats');

// Fields
export const apiGetFieldsByTenant = (tenantId) =>
  request('GET', `/api/fields/tenant/${tenantId}`, null, false);
export const apiGetFieldById = (id) => request('GET', `/api/fields/${id}`, null, false);
export const apiGetMyFields = () => request('GET', '/api/fields/my');
export const apiCreateField = (body) => request('POST', '/api/fields', body);
export const apiUpdateField = (id, body) => request('PUT', `/api/fields/${id}`, body);
export const apiDeleteField = (id) => request('DELETE', `/api/fields/${id}`);
export const apiToggleMaintenance = (id) => request('PATCH', `/api/fields/${id}/maintenance`, {});

// Bookings
export const apiCheckAvailability = (fieldId, date) =>
  request('GET', `/api/bookings/availability?fieldId=${fieldId}&date=${date}`, null, false);
export const apiCreateBooking = (body) => request('POST', '/api/bookings', body);
export const apiGetMyBookings = () => request('GET', '/api/bookings/my');
export const apiGetBookingById = (id) => request('GET', `/api/bookings/${id}`);
export const apiGetTenantBookings = (date = '') =>
  request('GET', `/api/bookings/tenant${date ? `?date=${date}` : ''}`);
export const apiCancelBooking = (id) => request('PATCH', `/api/bookings/${id}/cancel`, {});

// Payments
export const apiGetPaymentByBookingId = (bookingId) =>
  request('GET', `/api/payments/booking/${bookingId}`);
export const apiUpdatePaymentStatus = (id, status) =>
  request('PATCH', `/api/payments/${id}/status`, { status });
'@
Write-File "$root\src\lib\api.js" $content

# ==============================================================
# FILE 9 - src/lib/auth.js
# ==============================================================
$content = @'
'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { apiGetMe } from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      apiGetMe()
        .then((res) => setUser(res.data))
        .catch(() => {
          localStorage.removeItem('token');
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = (token, userData) => {
    localStorage.setItem('token', token);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
'@
Write-File "$root\src\lib\auth.js" $content

# ==============================================================
# FILE 10 - src/app/layout.jsx
# ==============================================================
$content = @'
import { AuthProvider } from '@/lib/auth';
import '@/styles/globals.css';

export const metadata = {
  title: 'SewaTempat - Booking Olahraga Online',
  description: 'Platform booking lapangan olahraga terpercaya',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
'@
Write-File "$root\src\app\layout.jsx" $content

# ==============================================================
# FILE 11 - src/components/ui/Button.jsx
# ==============================================================
$content = @'
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  ...props
}) {
  const base = 'inline-flex items-center justify-center font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

  const variants = {
    primary: 'bg-green-600 text-white hover:bg-green-700 focus:ring-green-500',
    secondary: 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 focus:ring-gray-400',
    danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
    ghost: 'bg-transparent text-gray-600 hover:bg-gray-100 focus:ring-gray-400',
    warning: 'bg-yellow-500 text-white hover:bg-yellow-600 focus:ring-yellow-400',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      )}
      {children}
    </button>
  );
}
'@
Write-File "$root\src\components\ui\Button.jsx" $content

# ==============================================================
# FILE 12 - src/components/ui/Badge.jsx
# ==============================================================
$content = @'
export default function Badge({ children, className = '' }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${className}`}>
      {children}
    </span>
  );
}
'@
Write-File "$root\src\components\ui\Badge.jsx" $content

# ==============================================================
# FILE 13 - src/components/ui/Card.jsx
# ==============================================================
$content = @'
export default function Card({ children, className = '', onClick }) {
  return (
    <div
      className={`bg-white rounded-xl shadow-sm border border-gray-100 ${onClick ? 'cursor-pointer hover:shadow-md transition-shadow' : ''} ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  );
}
'@
Write-File "$root\src\components\ui\Card.jsx" $content

# ==============================================================
# FILE 14 - src/components/ui/LoadingSpinner.jsx
# ==============================================================
$content = @'
export default function LoadingSpinner({ size = 'md', text = 'Loading...' }) {
  const sizes = { sm: 'h-4 w-4', md: 'h-8 w-8', lg: 'h-12 w-12' };
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className={`animate-spin rounded-full border-4 border-gray-200 border-t-green-600 ${sizes[size]}`} />
      {text && <p className="mt-3 text-sm text-gray-500">{text}</p>}
    </div>
  );
}
'@
Write-File "$root\src\components\ui\LoadingSpinner.jsx" $content

# ==============================================================
# FILE 15 - src/components/ui/Modal.jsx
# ==============================================================
$content = @'
'use client';

import { useEffect } from 'react';

export default function Modal({ isOpen, onClose, title, children }) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">&times;</button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
'@
Write-File "$root\src\components\ui\Modal.jsx" $content

# ==============================================================
# FILE 16 - src/components/Navbar.jsx
# ==============================================================
$content = @'
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';

export default function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const getDashboardLink = () => {
    if (!user) return null;
    if (user.role === 'MEGA_ADMIN') return '/admin';
    if (user.role === 'TENANT_OWNER') return '/tenant';
    return '/bookings';
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center space-x-2">
            <span className="text-2xl">🏟️</span>
            <span className="text-xl font-bold text-green-600">SewaTempat</span>
          </Link>

          <div className="hidden md:flex items-center space-x-6">
            <Link href="/" className="text-gray-600 hover:text-green-600 text-sm font-medium">Beranda</Link>
            <Link href="/venues" className="text-gray-600 hover:text-green-600 text-sm font-medium">Cari Venue</Link>
            {user && (
              <Link href="/bookings" className="text-gray-600 hover:text-green-600 text-sm font-medium">Booking Saya</Link>
            )}
          </div>

          <div className="flex items-center space-x-3">
            {user ? (
              <>
                <Link
                  href={getDashboardLink()}
                  className="text-sm text-gray-600 hover:text-green-600 font-medium"
                >
                  {user.name}
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-lg transition-colors"
                >
                  Keluar
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="text-sm text-gray-600 hover:text-green-600 font-medium">Masuk</Link>
                <Link href="/register" className="text-sm bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors">Daftar</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
'@
Write-File "$root\src\components\Navbar.jsx" $content

# ==============================================================
# FILE 17 - src/components/Sidebar.jsx
# ==============================================================
$content = @'
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';

const adminLinks = [
  { href: '/admin', label: 'Dashboard', icon: '📊' },
  { href: '/admin/tenants', label: 'Kelola Tenant', icon: '🏢' },
];

const tenantLinks = [
  { href: '/tenant', label: 'Dashboard', icon: '📊' },
  { href: '/tenant/fields', label: 'Lapangan', icon: '⚽' },
  { href: '/tenant/bookings', label: 'Booking Masuk', icon: '📅' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const links = user?.role === 'MEGA_ADMIN' ? adminLinks : tenantLinks;

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <aside className="w-64 bg-white border-r border-gray-200 min-h-screen flex flex-col">
      <div className="p-6 border-b border-gray-100">
        <Link href="/" className="flex items-center space-x-2">
          <span className="text-2xl">🏟️</span>
          <span className="text-lg font-bold text-green-600">SewaTempat</span>
        </Link>
      </div>

      <div className="px-4 py-4 border-b border-gray-100">
        <p className="text-xs text-gray-400 uppercase font-semibold mb-1">Logged in as</p>
        <p className="text-sm font-medium text-gray-800">{user?.name}</p>
        <p className="text-xs text-gray-500">{user?.role?.replace('_', ' ')}</p>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1">
        {links.map((link) => {
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? 'bg-green-50 text-green-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <span>{link.icon}</span>
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-100">
        <button
          onClick={handleLogout}
          className="w-full text-sm text-left flex items-center space-x-2 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        >
          <span>🚪</span>
          <span>Keluar</span>
        </button>
      </div>
    </aside>
  );
}
'@
Write-File "$root\src\components\Sidebar.jsx" $content

# ==============================================================
# FILE 18 - src/components/FieldCard.jsx
# ==============================================================
$content = @'
import Link from 'next/link';
import Card from './ui/Card';
import Badge from './ui/Badge';
import { formatCurrency, getStatusColor, FIELD_TYPE_LABELS } from '@/lib/utils';

export default function FieldCard({ field, tenantName }) {
  return (
    <Link href={`/fields/${field.id}`}>
      <Card className="p-5 hover:shadow-md transition-shadow">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="font-semibold text-gray-900">{field.name}</h3>
            {tenantName && <p className="text-xs text-gray-500 mt-0.5">{tenantName}</p>}
          </div>
          <Badge className={getStatusColor(field.status)}>{field.status}</Badge>
        </div>
        <div className="space-y-1.5">
          <p className="text-sm text-gray-600">{FIELD_TYPE_LABELS[field.type] || field.type}</p>
          <p className="text-lg font-bold text-green-600">{formatCurrency(field.pricePerHour)}<span className="text-sm font-normal text-gray-500">/jam</span></p>
          <p className="text-xs text-gray-500">⏰ {field.openTime} - {field.closeTime}</p>
        </div>
      </Card>
    </Link>
  );
}
'@
Write-File "$root\src\components\FieldCard.jsx" $content

# ==============================================================
# FILE 19 - src/components/BookingCard.jsx
# ==============================================================
$content = @'
import Link from 'next/link';
import Card from './ui/Card';
import Badge from './ui/Badge';
import { formatCurrency, formatDate, getStatusColor } from '@/lib/utils';

export default function BookingCard({ booking }) {
  return (
    <Link href={`/bookings/${booking.id}`}>
      <Card className="p-5 hover:shadow-md transition-shadow">
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="font-semibold text-gray-900">{booking.field?.name}</p>
            <p className="text-sm text-gray-500">{booking.tenant?.name}</p>
          </div>
          <Badge className={getStatusColor(booking.status)}>{booking.status}</Badge>
        </div>
        <div className="space-y-1 text-sm text-gray-600">
          <p>📅 {formatDate(booking.date)}</p>
          <p>⏰ {booking.startTime} - {booking.endTime}</p>
          <p className="font-semibold text-green-600 text-base mt-2">{formatCurrency(booking.totalPrice)}</p>
        </div>
      </Card>
    </Link>
  );
}
'@
Write-File "$root\src\components\BookingCard.jsx" $content

# ==============================================================
# FILE 20 - src/components/TimeSlotPicker.jsx
# 
# Script PowerShell untuk membuat semua file frontend Next.js
# Bagian 2: FILE 20 sampai AKHIR (TimeSlotPicker.jsx dan semua page files)

# FILE 20: TimeSlotPicker.jsx
Write-File -Path "src/components/TimeSlotPicker.jsx" -Content @'
'use client';

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const TimeSlotPicker = ({ onSelectTime, selectedDate, minTime = '06:00', maxTime = '22:00' }) => {
  const [currentHour, setCurrentHour] = useState(6);
  const timeSlots = [];

  const minHour = parseInt(minTime.split(':')[0]);
  const maxHour = parseInt(maxTime.split(':')[0]);

  for (let hour = minHour; hour < maxHour; hour++) {
    for (let minute = 0; minute < 60; minute += 30) {
      const time = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
      timeSlots.push(time);
    }
  }

  const visibleSlots = timeSlots.slice(currentHour * 2, (currentHour + 4) * 2);

  const handlePrev = () => {
    if (currentHour > minHour) {
      setCurrentHour(currentHour - 1);
    }
  };

  const handleNext = () => {
    if (currentHour < maxHour - 4) {
      setCurrentHour(currentHour + 1);
    }
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={handlePrev}
          disabled={currentHour <= minHour}
          className="p-2 hover:bg-gray-100 disabled:opacity-50 rounded"
        >
          <ChevronLeft size={20} />
        </button>

        <div className="grid grid-cols-4 gap-2 flex-1 mx-4">
          {visibleSlots.map((time) => (
            <button
              key={time}
              onClick={() => onSelectTime(time)}
              className="py-2 px-3 border rounded hover:bg-blue-50 hover:border-blue-500 text-sm font-medium"
            >
              {time}
            </button>
          ))}
        </div>

        <button
          onClick={handleNext}
          disabled={currentHour >= maxHour - 4}
          className="p-2 hover:bg-gray-100 disabled:opacity-50 rounded"
        >
          <ChevronRight size={20} />
        </button>
      </div>
    </div>
  );
};

export default TimeSlotPicker;
'@

# FILE 21: src/app/(auth)/layout.jsx
Write-File -Path "src/app/(auth)/layout.jsx" -Content @'
export const metadata = {
  title: 'Authentication - SewaTempat',
  description: 'Login and register to SewaTempat',
};

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {children}
      </div>
    </div>
  );
}
'@

# FILE 22: src/app/(auth)/login/page.jsx
Write-File -Path "src/app/(auth)/login/page.jsx" -Content @'
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Lock, AlertCircle, Loader } from 'lucide-react';
import axios from 'axios';

export default function LoginPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await axios.post('/api/auth/login', formData);
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      
      if (response.data.user.role === 'admin') {
        router.push('/admin');
      } else if (response.data.user.role === 'tenant') {
        router.push('/tenant');
      } else {
        router.push('/');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-8">
      <h1 className="text-3xl font-bold text-center mb-2 text-gray-800">SewaTempat</h1>
      <p className="text-center text-gray-600 mb-8">Temukan tempat sempurna untuk acara Anda</p>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
          <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
            Email
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-3 text-gray-400" size={20} />
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
            Password
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-3 text-gray-400" size={20} />
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-2 px-4 rounded-lg transition flex items-center justify-center gap-2"
        >
          {loading && <Loader size={18} className="animate-spin" />}
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>

      <p className="text-center mt-6 text-gray-600">
        Belum punya akun?{' '}
        <Link href="/register" className="text-blue-600 hover:text-blue-700 font-semibold">
          Daftar di sini
        </Link>
      </p>
    </div>
  );
}
'@

# FILE 23: src/app/(auth)/register/page.jsx
Write-File -Path "src/app/(auth)/register/page.jsx" -Content @'
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User, Mail, Lock, AlertCircle, Loader, Phone } from 'lucide-react';
import axios from 'axios';

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'user',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const { confirmPassword, ...dataToSend } = formData;
      const response = await axios.post('/api/auth/register', dataToSend);
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      router.push('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-8">
      <h1 className="text-3xl font-bold text-center mb-2 text-gray-800">Buat Akun</h1>
      <p className="text-center text-gray-600 mb-8">Bergabunglah dengan SewaTempat hari ini</p>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
          <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
            Nama Lengkap
          </label>
          <div className="relative">
            <User className="absolute left-3 top-3 text-gray-400" size={20} />
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="John Doe"
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
            Email
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-3 text-gray-400" size={20} />
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
            Nomor Telepon
          </label>
          <div className="relative">
            <Phone className="absolute left-3 top-3 text-gray-400" size={20} />
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+62812345678"
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
            Password
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-3 text-gray-400" size={20} />
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
            Konfirmasi Password
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-3 text-gray-400" size={20} />
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="••••••••"
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-2">
            Pilih Role
          </label>
          <select
            id="role"
            name="role"
            value={formData.role}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="user">Penyewa (User)</option>
            <option value="tenant">Pemilik Tempat (Tenant)</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-2 px-4 rounded-lg transition flex items-center justify-center gap-2"
        >
          {loading && <Loader size={18} className="animate-spin" />}
          {loading ? 'Creating account...' : 'Create Account'}
        </button>
      </form>

      <p className="text-center mt-6 text-gray-600">
        Sudah punya akun?{' '}
        <Link href="/login" className="text-blue-600 hover:text-blue-700 font-semibold">
          Login di sini
        </Link>
      </p>
    </div>
  );
}
'@

# FILE 24: src/app/(dashboard)/layout.jsx
Write-File -Path "src/app/(dashboard)/layout.jsx" -Content @'
'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import Navbar from '@/components/Navbar';

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (!token || !userData) {
      router.push('/login');
      return;
    }

    try {
      const parsedUser = JSON.parse(userData);
      if (parsedUser.role !== 'admin' && parsedUser.role !== 'tenant') {
        router.push('/');
        return;
      }
      setUser(parsedUser);
    } catch (err) {
      router.push('/login');
    } finally {
      setLoading(false);
    }
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar user={user} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar user={user} />
        <main className="flex-1 overflow-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
'@

# FILE 25: src/app/(dashboard)/admin/page.jsx
Write-File -Path "src/app/(dashboard)/admin/page.jsx" -Content @'
'use client';

import React, { useEffect, useState } from 'react';
import { BarChart3, Users, MapPin, BookOpen, TrendingUp } from 'lucide-react';
import axios from 'axios';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/admin/stats', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStats(response.data);
    } catch (err) {
      setError('Failed to fetch statistics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Dashboard Admin</h1>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          icon={<Users className="text-blue-600" size={32} />}
          label="Total Users"
          value={stats?.totalUsers || 0}
        />
        <StatCard
          icon={<Users className="text-green-600" size={32} />}
          label="Total Tenants"
          value={stats?.totalTenants || 0}
        />
        <StatCard
          icon={<MapPin className="text-purple-600" size={32} />}
          label="Total Venues"
          value={stats?.totalVenues || 0}
        />
        <StatCard
          icon={<BookOpen className="text-orange-600" size={32} />}
          label="Total Bookings"
          value={stats?.totalBookings || 0}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <TrendingUp size={24} />
            Monthly Revenue
          </h2>
          <div className="text-3xl font-bold text-blue-600">
            Rp {(stats?.monthlyRevenue || 0).toLocaleString('id-ID')}
          </div>
          <p className="text-gray-600 text-sm mt-2">Last 30 days</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <BarChart3 size={24} />
            Booking Rate
          </h2>
          <div className="text-3xl font-bold text-green-600">
            {((stats?.bookingRate || 0) * 100).toFixed(1)}%
          </div>
          <p className="text-gray-600 text-sm mt-2">Occupancy rate</p>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value }) {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-600 text-sm font-medium">{label}</p>
          <p className="text-3xl font-bold text-gray-800 mt-2">{value}</p>
        </div>
        <div>{icon}</div>
      </div>
    </div>
  );
}
'@

# FILE 26: src/app/(dashboard)/admin/tenants/page.jsx
Write-File -Path "src/app/(dashboard)/admin/tenants/page.jsx" -Content @'
'use client';

import React, { useEffect, useState } from 'react';
import { Search, Filter, Eye, Trash2, CheckCircle, Clock } from 'lucide-react';
import axios from 'axios';

export default function AdminTenantsPage() {
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchTenants();
  }, [filterStatus]);

  const fetchTenants = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/admin/tenants', {
        headers: { Authorization: `Bearer ${token}` },
        params: { status: filterStatus },
      });
      setTenants(response.data.tenants);
    } catch (err) {
      setError('Failed to fetch tenants');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveTenant = async (tenantId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(
        `/api/admin/tenants/${tenantId}/approve`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchTenants();
    } catch (err) {
      setError('Failed to approve tenant');
    }
  };

  const handleDeleteTenant = async (tenantId) => {
    if (window.confirm('Are you sure?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`/api/admin/tenants/${tenantId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        fetchTenants();
      } catch (err) {
        setError('Failed to delete tenant');
      }
    }
  };

  const filteredTenants = tenants.filter((tenant) =>
    tenant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tenant.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Manage Tenants</h1>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          {error}
        </div>
      )}

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter size={20} />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Email</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Phone</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTenants.map((tenant) => (
                <tr key={tenant.id} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="py-3 px-4">{tenant.name}</td>
                  <td className="py-3 px-4">{tenant.email}</td>
                  <td className="py-3 px-4">{tenant.phone}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${
                        tenant.status === 'approved'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {tenant.status === 'approved' ? (
                        <CheckCircle size={16} />
                      ) : (
                        <Clock size={16} />
                      )}
                      {tenant.status}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex gap-2">
                      {tenant.status === 'pending' && (
                        <button
                          onClick={() => handleApproveTenant(tenant.id)}
                          className="p-2 bg-green-100 hover:bg-green-200 rounded text-green-700"
                        >
                          <CheckCircle size={18} />
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteTenant(tenant.id)}
                        className="p-2 bg-red-100 hover:bg-red-200 rounded text-red-700"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredTenants.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No tenants found.
          </div>
        )}
      </div>
    </div>
  );
}
'@

# FILE 27: src/app/(dashboard)/tenant/page.jsx
Write-File -Path "src/app/(dashboard)/tenant/page.jsx" -Content @'
'use client';

import React, { useEffect, useState } from 'react';
import { MapPin, Users, BookOpen, TrendingUp } from 'lucide-react';
import axios from 'axios';

export default function TenantDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/tenant/stats', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStats(response.data);
    } catch (err) {
      setError('Failed to fetch statistics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div>
      <h1 