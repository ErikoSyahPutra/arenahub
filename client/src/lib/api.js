// Simulated local database in localStorage
const DB_PREFIX = 'arenahub_db_';

const getDB = (key, defaultVal = []) => {
  if (typeof window === 'undefined') return defaultVal;
  const val = localStorage.getItem(DB_PREFIX + key);
  if (!val) {
    localStorage.setItem(DB_PREFIX + key, JSON.stringify(defaultVal));
    return defaultVal;
  }
  try {
    return JSON.parse(val);
  } catch (e) {
    return defaultVal;
  }
};

const setDB = (key, val) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(DB_PREFIX + key, JSON.stringify(val));
};

// Seed initial data if not present
const seedDatabase = () => {
  if (typeof window === 'undefined') return;

  const users = getDB('users', null);
  if (users !== null) return; // already seeded

  const initialUsers = [
    { id: 'user-1', name: 'Budi Santoso', email: 'user@example.com', password: 'password', role: 'USER' },
    { id: 'tenant-owner-1', name: 'Andi Wijaya', email: 'owner@example.com', password: 'password', role: 'TENANT_OWNER' },
    { id: 'admin-1', name: 'Admin Super', email: 'admin@example.com', password: 'password', role: 'MEGA_ADMIN' }
  ];

  const initialTenants = [
    { id: 'tenant-1', name: 'GOR Arena Harapan', address: 'Jl. Harapan Indah No. 12, Jakarta', description: 'Gedung Olahraga modern dengan lapangan berkualitas tinggi standar internasional. Menyediakan lapangan futsal, badminton, dan basket.', ownerId: 'tenant-owner-1', status: 'APPROVED', slug: 'gor-arena-harapan', createdAt: new Date().toISOString() },
    { id: 'tenant-2', name: 'Champion Sports Center', address: 'Jl. Sudirman Kav. 21, Bandung', description: 'Pusat olahraga terlengkap di Bandung dengan fasilitas parkir luas, kantin, shower room, dan perlengkapan sewa lengkap.', ownerId: 'tenant-owner-2', status: 'APPROVED', slug: 'champion-sports-center', createdAt: new Date().toISOString() },
    { id: 'tenant-3', name: 'Prima Badminton Hall', address: 'Jl. Pemuda No. 45, Surabaya', description: 'Spesialis lapangan badminton dengan pencahayaan anti-silau kelas profesional dan lantai karpet khusus.', ownerId: 'tenant-owner-3', status: 'APPROVED', slug: 'prima-badminton-hall', createdAt: new Date().toISOString() }
  ];

  const initialFields = [
    { id: 'field-1', name: 'Lapangan Futsal Interlock A', tenantId: 'tenant-1', type: 'FUTSAL', pricePerHour: 150000, openTime: '08:00', closeTime: '22:00', facilities: 'Interlock flooring, Kamar ganti, Shower, Wi-Fi', status: 'READY', photo: '' },
    { id: 'field-2', name: 'Court Badminton Vinyl 1', tenantId: 'tenant-1', type: 'BADMINTON', pricePerHour: 60000, openTime: '08:00', closeTime: '22:00', facilities: 'Lantai vinyl, Wasit, Air minum', status: 'READY', photo: '' },
    { id: 'field-3', name: 'Lapangan Basket Indoor', tenantId: 'tenant-1', type: 'BASKETBALL', pricePerHour: 200000, openTime: '08:00', closeTime: '22:00', facilities: 'Fasilitas lampu, Bola basket gratis, Papan skor digital', status: 'READY', photo: '' },
    { id: 'field-4', name: 'Lapangan Tennis Clay Court', tenantId: 'tenant-2', type: 'TENNIS', pricePerHour: 120000, openTime: '07:00', closeTime: '21:00', facilities: 'Sewa raket tennis, Lapangan tanah liat', status: 'READY', photo: '' },
    { id: 'field-5', name: 'Futsal Rumput Sintetis B', tenantId: 'tenant-2', type: 'FUTSAL', pricePerHour: 130000, openTime: '07:00', closeTime: '21:00', facilities: 'Rumput sintetis empuk, Bola sewa', status: 'READY', photo: '' },
    { id: 'field-6', name: 'Court Badminton Executive 1', tenantId: 'tenant-3', type: 'BADMINTON', pricePerHour: 80000, openTime: '06:00', closeTime: '23:00', facilities: 'Premium court, Ruang AC, Handuk gratis', status: 'READY', photo: '' }
  ];

  const initialEquipments = [
    { id: 'eq-1', name: 'Raket Yonex Premium', tenantId: 'tenant-1', price: 15000, stock: 10 },
    { id: 'eq-2', name: 'Bola Futsal FIFA Approved', tenantId: 'tenant-1', price: 10000, stock: 5 },
    { id: 'eq-3', name: 'Rompi Futsal (Set)', tenantId: 'tenant-1', price: 20000, stock: 4 },
    { id: 'eq-4', name: 'Raket Tennis Wilson', tenantId: 'tenant-2', price: 25000, stock: 6 }
  ];

  const initialBookings = [
    { id: 'booking-1', userId: 'user-1', fieldId: 'field-1', date: new Date().toISOString().slice(0, 10), startTime: '09:00', endTime: '11:00', totalPrice: 300000, status: 'PAID', createdAt: new Date(Date.now() - 3600000 * 2).toISOString(), paymentMethod: 'QRIS_XENDIT', equipments: [] },
    { id: 'booking-2', userId: 'user-1', fieldId: 'field-2', date: new Date().toISOString().slice(0, 10), startTime: '16:00', endTime: '17:00', totalPrice: 60000, status: 'PENDING', createdAt: new Date().toISOString(), paymentMethod: 'CASH', equipments: [] }
  ];

  const initialPayments = [
    { id: 'pay-1', bookingId: 'booking-1', amount: 300000, status: 'SUCCESS', method: 'QRIS_XENDIT', paymentLink: 'https://sandbox.xendit.co' },
    { id: 'pay-2', bookingId: 'booking-2', amount: 60000, status: 'PENDING', method: 'CASH' }
  ];

  const initialNotifications = [
    { id: 'notif-1', userId: 'user-1', title: 'Booking Berhasil!', message: 'Booking Lapangan Futsal Interlock A pada tanggal hari ini telah berhasil dibayar.', read: false, createdAt: new Date(Date.now() - 3600000).toISOString() },
    { id: 'notif-2', userId: 'user-1', title: 'Menunggu Pembayaran', message: 'Silakan bayar tunai di kasir untuk Court Badminton Vinyl 1.', read: true, createdAt: new Date().toISOString() }
  ];

  setDB('users', initialUsers);
  setDB('tenants', initialTenants);
  setDB('fields', initialFields);
  setDB('equipments', initialEquipments);
  setDB('bookings', initialBookings);
  setDB('payments', initialPayments);
  setDB('notifications', initialNotifications);
};

// Initialize DB
seedDatabase();

// Helper to get active user based on localStorage token
const getLoggedUser = () => {
  if (typeof window === 'undefined') return null;
  const token = localStorage.getItem('token');
  if (!token) return null;
  const userId = token.replace('mock-token-', '');
  const users = getDB('users');
  return users.find(u => u.id === userId) || null;
};

// Simulated network latency
const latency = (ms = 300) => new Promise(resolve => setTimeout(resolve, ms));

// --- API IMPLEMENTATION ---

export const apiRegister = async (body) => {
  await latency();
  const users = getDB('users');
  if (users.find(u => u.email === body.email)) {
    throw new Error('Email sudah terdaftar');
  }
  const newUser = {
    id: 'user-' + Date.now(),
    name: body.name,
    email: body.email,
    password: body.password,
    role: body.role || 'USER'
  };
  users.push(newUser);
  setDB('users', users);
  return { success: true, message: 'Registrasi berhasil' };
};

export const apiLogin = async (body) => {
  await latency();
  const users = getDB('users');
  const user = users.find(u => u.email === body.email && u.password === body.password);
  if (!user) {
    throw new Error('Email atau password salah');
  }
  const token = 'mock-token-' + user.id;
  return {
    success: true,
    data: { token, user }
  };
};

export const apiGetMe = async () => {
  await latency(100);
  const user = getLoggedUser();
  if (!user) throw new Error('Unauthorized');
  return { success: true, data: user };
};

export const apiGetTenants = async (search = '') => {
  await latency();
  const tenants = getDB('tenants').filter(t => t.status === 'APPROVED');
  const fields = getDB('fields');
  
  const formatted = tenants.map(t => {
    const tFields = fields.filter(f => f.tenantId === t.id);
    return {
      ...t,
      _count: { fields: tFields.length }
    };
  });

  if (!search) {
    return { success: true, data: formatted };
  }

  const query = search.toLowerCase();
  const filtered = formatted.filter(t => 
    t.name.toLowerCase().includes(query) || 
    t.address.toLowerCase().includes(query) ||
    t.description?.toLowerCase().includes(query)
  );
  return { success: true, data: filtered };
};

export const apiGetTenantById = async (id) => {
  await latency();
  const tenants = getDB('tenants');
  const tenant = tenants.find(t => t.id === id);
  if (!tenant) throw new Error('Tenant tidak ditemukan');
  
  const fields = getDB('fields').filter(f => f.tenantId === id);
  return {
    success: true,
    data: { ...tenant, fields }
  };
};

export const apiGetTenantBySlug = async (slug) => {
  await latency();
  const tenants = getDB('tenants');
  const tenant = tenants.find(t => t.slug === slug);
  if (!tenant) throw new Error('Tenant tidak ditemukan');
  
  const fields = getDB('fields').filter(f => f.tenantId === tenant.id);
  return {
    success: true,
    data: { ...tenant, fields }
  };
};

export const apiGetMyTenant = async () => {
  await latency();
  const user = getLoggedUser();
  if (!user) throw new Error('Unauthorized');
  
  const tenants = getDB('tenants');
  const tenant = tenants.find(t => t.ownerId === user.id);
  if (!tenant) return { success: true, data: null };
  return { success: true, data: tenant };
};

export const apiGetMyTenantStats = async () => {
  await latency();
  const user = getLoggedUser();
  if (!user) throw new Error('Unauthorized');
  
  const tenants = getDB('tenants');
  const tenant = tenants.find(t => t.ownerId === user.id);
  if (!tenant) throw new Error('Tenant tidak ditemukan');

  const fields = getDB('fields').filter(f => f.tenantId === tenant.id);
  const bookings = getDB('bookings');
  
  // filter bookings for fields of this tenant
  const fieldIds = fields.map(f => f.id);
  const tenantBookings = bookings.filter(b => fieldIds.includes(b.fieldId));

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayBookingsCount = tenantBookings.filter(b => b.date === todayStr).length;

  const paidBookings = tenantBookings.filter(b => b.status === 'PAID');
  const grossRevenue = paidBookings.reduce((sum, b) => sum + b.totalPrice, 0);
  const commissionRate = 0.1; // 10%
  const commissionAmount = grossRevenue * commissionRate;
  const netRevenue = grossRevenue - commissionAmount;

  return {
    success: true,
    data: {
      todayBookings: todayBookingsCount,
      totalFields: fields.length,
      monthlyRevenue: {
        gross: grossRevenue,
        commissionRate,
        commissionAmount,
        net: netRevenue
      }
    }
  };
};

export const apiRegisterTenant = async (body) => {
  await latency();
  const user = getLoggedUser();
  if (!user) throw new Error('Unauthorized');
  
  const tenants = getDB('tenants');
  const exists = tenants.find(t => t.ownerId === user.id);
  if (exists) throw new Error('Anda sudah memiliki GOR yang terdaftar');

  const newTenant = {
    id: 'tenant-' + Date.now(),
    name: body.name,
    address: body.address,
    description: body.description || '',
    ownerId: user.id,
    status: 'PENDING',
    slug: body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    createdAt: new Date().toISOString()
  };

  tenants.push(newTenant);
  setDB('tenants', tenants);
  return { success: true, data: newTenant };
};

export const apiUpdateMyTenant = async (body) => {
  await latency();
  const user = getLoggedUser();
  if (!user) throw new Error('Unauthorized');
  
  const tenants = getDB('tenants');
  const idx = tenants.findIndex(t => t.ownerId === user.id);
  if (idx === -1) throw new Error('Tenant tidak ditemukan');

  tenants[idx] = {
    ...tenants[idx],
    name: body.name || tenants[idx].name,
    address: body.address || tenants[idx].address,
    description: body.description || tenants[idx].description,
    theme: body.theme || tenants[idx].theme
  };

  setDB('tenants', tenants);
  return { success: true, data: tenants[idx] };
};

export const apiGetMyEquipments = async () => {
  await latency();
  const user = getLoggedUser();
  if (!user) throw new Error('Unauthorized');
  
  const tenants = getDB('tenants');
  const tenant = tenants.find(t => t.ownerId === user.id);
  if (!tenant) throw new Error('Tenant tidak ditemukan');

  const equipments = getDB('equipments').filter(e => e.tenantId === tenant.id);
  return { success: true, data: equipments };
};

export const apiCreateEquipment = async (body) => {
  await latency();
  const user = getLoggedUser();
  if (!user) throw new Error('Unauthorized');
  
  const tenants = getDB('tenants');
  const tenant = tenants.find(t => t.ownerId === user.id);
  if (!tenant) throw new Error('Tenant tidak ditemukan');

  const equipments = getDB('equipments');
  const newEq = {
    id: 'eq-' + Date.now(),
    name: body.name,
    tenantId: tenant.id,
    price: Number(body.price),
    stock: Number(body.stock)
  };
  equipments.push(newEq);
  setDB('equipments', equipments);
  return { success: true, data: newEq };
};

export const apiUpdateEquipment = async (id, body) => {
  await latency();
  const equipments = getDB('equipments');
  const idx = equipments.findIndex(e => e.id === id);
  if (idx === -1) throw new Error('Peralatan tidak ditemukan');

  equipments[idx] = {
    ...equipments[idx],
    name: body.name || equipments[idx].name,
    price: Number(body.price) || equipments[idx].price,
    stock: Number(body.stock) || equipments[idx].stock
  };
  setDB('equipments', equipments);
  return { success: true, data: equipments[idx] };
};

export const apiDeleteEquipment = async (id) => {
  await latency();
  let equipments = getDB('equipments');
  equipments = equipments.filter(e => e.id !== id);
  setDB('equipments', equipments);
  return { success: true, message: 'Peralatan berhasil dihapus' };
};

export const apiGetEquipmentsByTenant = async (tenantId) => {
  await latency();
  const equipments = getDB('equipments').filter(e => e.tenantId === tenantId);
  return { success: true, data: equipments };
};

export const apiAdminGetTenants = async (status = '') => {
  await latency();
  let tenants = getDB('tenants');
  if (status) {
    tenants = tenants.filter(t => t.status === status);
  }

  const users = getDB('users');
  const fields = getDB('fields');
  const bookings = getDB('bookings');

  const populated = tenants.map(t => {
    const owner = users.find(u => u.id === t.ownerId);
    const tenantFields = fields.filter(f => f.tenantId === t.id);
    const fieldIds = tenantFields.map(f => f.id);
    const tenantBookings = bookings.filter(b => fieldIds.includes(b.fieldId));

    return {
      ...t,
      owner,
      _count: {
        fields: tenantFields.length,
        bookings: tenantBookings.length
      }
    };
  });

  return { success: true, data: populated };
};

export const apiAdminGetTenantDetails = async (tenantId) => {
  await latency();
  const tenants = getDB('tenants');
  const tenant = tenants.find(t => t.id === tenantId);
  if (!tenant) throw new Error('Tenant tidak ditemukan');

  const users = getDB('users');
  const owner = users.find(u => u.id === tenant.ownerId);

  const fields = getDB('fields').filter(f => f.tenantId === tenantId);
  const fieldIds = fields.map(f => f.id);

  const bookings = getDB('bookings').filter(b => fieldIds.includes(b.fieldId));
  const populatedBookings = bookings.map(b => {
    const bookingUser = users.find(u => u.id === b.userId);
    const field = fields.find(f => f.id === b.fieldId);
    return {
      ...b,
      user: bookingUser,
      field
    };
  }).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  // Stats
  const nonCancelledBookings = bookings.filter(b => b.status !== 'CANCELLED');
  const grossRevenue = nonCancelledBookings.reduce((sum, b) => sum + b.totalPrice, 0);
  const commission = grossRevenue * 0.1;
  const netRevenue = grossRevenue - commission;

  return {
    success: true,
    data: {
      tenant: {
        ...tenant,
        owner
      },
      fields,
      bookings: populatedBookings,
      stats: {
        grossRevenue,
        commission,
        netRevenue,
        totalBookings: bookings.length,
        activeBookings: nonCancelledBookings.length
      }
    }
  };
};

export const apiAdminApproveTenant = async (id) => {
  await latency();
  const tenants = getDB('tenants');
  const idx = tenants.findIndex(t => t.id === id);
  if (idx === -1) throw new Error('Tenant tidak ditemukan');
  tenants[idx].status = 'APPROVED';
  setDB('tenants', tenants);
  return { success: true, message: 'Tenant disetujui' };
};

export const apiAdminRejectTenant = async (id) => {
  await latency();
  const tenants = getDB('tenants');
  const idx = tenants.findIndex(t => t.id === id);
  if (idx === -1) throw new Error('Tenant tidak ditemukan');
  tenants[idx].status = 'REJECTED';
  setDB('tenants', tenants);
  return { success: true, message: 'Tenant ditolak' };
};

export const apiAdminGetStats = async () => {
  await latency();
  const bookings = getDB('bookings');
  const totalBookings = bookings.length;
  const totalRevenue = bookings.reduce((sum, b) => b.status === 'PAID' ? sum + b.totalPrice : sum, 0);
  const platformProfit = totalRevenue * 0.1;
  const tenantPayout = totalRevenue * 0.9;
  
  // calculate dynamic daily bookings stats for last 7 days
  const statsMap = {};
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    statsMap[dateStr] = 0;
  }
  bookings.forEach(b => {
    if (statsMap[b.date] !== undefined) {
      statsMap[b.date]++;
    }
  });
  const bookingsPerDay = Object.keys(statsMap).map(date => ({ date, count: statsMap[date] }));

  return {
    success: true,
    data: {
      totalBookings,
      totalRevenue,
      platformProfit,
      tenantPayout,
      bookingsPerDay
    }
  };
};

export const apiGetFieldsByTenant = async (tenantId) => {
  await latency();
  const fields = getDB('fields').filter(f => f.tenantId === tenantId);
  return { success: true, data: fields };
};

export const apiGetFieldById = async (id) => {
  await latency();
  const fields = getDB('fields');
  const field = fields.find(f => f.id === id);
  if (!field) throw new Error('Lapangan tidak ditemukan');
  
  const tenants = getDB('tenants');
  const tenant = tenants.find(t => t.id === field.tenantId);
  return {
    success: true,
    data: { ...field, tenant }
  };
};

export const apiGetMyFields = async () => {
  await latency();
  const user = getLoggedUser();
  if (!user) throw new Error('Unauthorized');
  
  const tenants = getDB('tenants');
  const tenant = tenants.find(t => t.ownerId === user.id);
  if (!tenant) throw new Error('Tenant tidak ditemukan');

  const fields = getDB('fields').filter(f => f.tenantId === tenant.id);
  return { success: true, data: fields };
};

export const apiCreateField = async (body) => {
  await latency();
  const user = getLoggedUser();
  if (!user) throw new Error('Unauthorized');
  
  const tenants = getDB('tenants');
  const tenant = tenants.find(t => t.ownerId === user.id);
  if (!tenant) throw new Error('Tenant tidak ditemukan');

  const fields = getDB('fields');
  const newField = {
    id: 'field-' + Date.now(),
    name: body.name,
    tenantId: tenant.id,
    type: body.type,
    pricePerHour: Number(body.pricePerHour),
    openTime: body.openTime || '08:00',
    closeTime: body.closeTime || '22:00',
    facilities: body.facilities || '',
    status: 'READY',
    photo: body.photo || ''
  };

  fields.push(newField);
  setDB('fields', fields);
  return { success: true, data: newField };
};

export const apiUpdateField = async (id, body) => {
  await latency();
  const fields = getDB('fields');
  const idx = fields.findIndex(f => f.id === id);
  if (idx === -1) throw new Error('Lapangan tidak ditemukan');

  fields[idx] = {
    ...fields[idx],
    name: body.name || fields[idx].name,
    type: body.type || fields[idx].type,
    pricePerHour: Number(body.pricePerHour) || fields[idx].pricePerHour,
    openTime: body.openTime || fields[idx].openTime,
    closeTime: body.closeTime || fields[idx].closeTime,
    facilities: body.facilities || fields[idx].facilities,
    photo: body.photo !== undefined ? body.photo : fields[idx].photo
  };

  setDB('fields', fields);
  return { success: true, data: fields[idx] };
};

export const apiDeleteField = async (id) => {
  await latency();
  let fields = getDB('fields');
  fields = fields.filter(f => f.id !== id);
  setDB('fields', fields);
  return { success: true, message: 'Lapangan berhasil dihapus' };
};

export const apiToggleMaintenance = async (id) => {
  await latency();
  const fields = getDB('fields');
  const idx = fields.findIndex(f => f.id === id);
  if (idx === -1) throw new Error('Lapangan tidak ditemukan');
  fields[idx].status = fields[idx].status === 'MAINTENANCE' ? 'READY' : 'MAINTENANCE';
  setDB('fields', fields);
  return { success: true, data: fields[idx] };
};

export const apiCheckAvailability = async (fieldId, date) => {
  await latency(150);
  const bookings = getDB('bookings');
  const fieldBookings = bookings.filter(b => b.fieldId === fieldId && b.date === date && b.status !== 'CANCELLED');
  const bookedSlots = fieldBookings.map(b => ({
    start: b.startTime,
    end: b.endTime
  }));
  return { success: true, data: { bookedSlots } };
};

export const apiCreateBooking = async (body) => {
  await latency();
  const user = getLoggedUser();
  if (!user) throw new Error('Unauthorized');

  const bookings = getDB('bookings');
  const fields = getDB('fields');
  const payments = getDB('payments');

  const field = fields.find(f => f.id === body.fieldId);
  if (!field) throw new Error('Lapangan tidak ditemukan');

  const startHour = parseInt(body.startTime.split(':')[0]);
  const endHour = parseInt(body.endTime.split(':')[0]);
  const duration = endHour - startHour;

  let totalPrice = duration * field.pricePerHour;
  
  // Add equipment costs
  if (body.equipments && body.equipments.length > 0) {
    const equipments = getDB('equipments');
    body.equipments.forEach(item => {
      const eq = equipments.find(e => e.id === item.equipmentId);
      if (eq) {
        totalPrice += (eq.price * item.quantity);
      }
    });
  }

  const isCash = body.paymentMethod === 'CASH';
  const bookingId = 'booking-' + Date.now();
  const paymentId = 'pay-' + Date.now();

  const newBooking = {
    id: bookingId,
    userId: user.id,
    fieldId: body.fieldId,
    date: body.date,
    startTime: body.startTime,
    endTime: body.endTime,
    totalPrice,
    status: 'PENDING',
    paymentMethod: body.paymentMethod,
    createdAt: new Date().toISOString(),
    equipments: body.equipments || []
  };

  const newPayment = {
    id: paymentId,
    bookingId,
    amount: totalPrice,
    status: 'PENDING',
    method: body.paymentMethod,
    paymentLink: isCash ? null : 'https://sandbox.xendit.co'
  };

  bookings.push(newBooking);
  payments.push(newPayment);

  setDB('bookings', bookings);
  setDB('payments', payments);

  // Send a mock notification
  const notifications = getDB('notifications');
  notifications.unshift({
    id: 'notif-' + Date.now(),
    userId: user.id,
    title: isCash ? 'Booking Tertunda' : 'Menunggu Pembayaran',
    message: `Silakan selesaikan pesanan Anda untuk ${field.name}.`,
    read: false,
    createdAt: new Date().toISOString()
  });
  setDB('notifications', notifications);

  return {
    success: true,
    data: {
      booking: {
        ...newBooking,
        payment: newPayment
      }
    }
  };
};

export const apiGetMyBookings = async () => {
  await latency();
  const user = getLoggedUser();
  if (!user) throw new Error('Unauthorized');

  const bookings = getDB('bookings').filter(b => b.userId === user.id);
  const fields = getDB('fields');
  const tenants = getDB('tenants');

  const populated = bookings.map(b => {
    const field = fields.find(f => f.id === b.fieldId);
    const tenant = field ? tenants.find(t => t.id === field.tenantId) : null;
    return {
      ...b,
      field,
      tenant
    };
  }).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return { success: true, data: populated };
};

export const apiGetBookingById = async (id) => {
  await latency();
  const bookings = getDB('bookings');
  const booking = bookings.find(b => b.id === id);
  if (!booking) throw new Error('Booking tidak ditemukan');

  const fields = getDB('fields');
  const field = fields.find(f => f.id === booking.fieldId);
  
  const tenants = getDB('tenants');
  const tenant = field ? tenants.find(t => t.id === field.tenantId) : null;

  const payments = getDB('payments');
  const payment = payments.find(p => p.bookingId === id);

  const users = getDB('users');
  const user = users.find(u => u.id === booking.userId);

  return {
    success: true,
    data: {
      ...booking,
      field,
      tenant,
      payment,
      user
    }
  };
};

export const apiGetTenantBookings = async (date = '') => {
  await latency();
  const user = getLoggedUser();
  if (!user) throw new Error('Unauthorized');

  const tenants = getDB('tenants');
  const tenant = tenants.find(t => t.ownerId === user.id);
  if (!tenant) throw new Error('Tenant tidak ditemukan');

  const fields = getDB('fields').filter(f => f.tenantId === tenant.id);
  const fieldIds = fields.map(f => f.id);

  let bookings = getDB('bookings').filter(b => fieldIds.includes(b.fieldId));
  if (date) {
    bookings = bookings.filter(b => b.date === date);
  }

  const users = getDB('users');
  const payments = getDB('payments');
  const populated = bookings.map(b => {
    const field = fields.find(f => f.id === b.fieldId);
    const bookingUser = users.find(u => u.id === b.userId);
    const payment = payments.find(p => p.bookingId === b.id);
    return {
      ...b,
      field,
      user: bookingUser,
      payment
    };
  }).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return { success: true, data: populated };
};

export const apiUpdateBookingDetails = async (id, body) => {
  await latency();
  const bookings = getDB('bookings');
  const idx = bookings.findIndex(b => b.id === id);
  if (idx === -1) throw new Error('Booking tidak ditemukan');

  bookings[idx].date = body.date || bookings[idx].date;
  bookings[idx].startTime = body.startTime || bookings[idx].startTime;
  bookings[idx].endTime = body.endTime || bookings[idx].endTime;

  // re-calculate price if time changed
  const fields = getDB('fields');
  const field = fields.find(f => f.id === bookings[idx].fieldId);
  if (field) {
    const startHour = parseInt(bookings[idx].startTime.split(':')[0]);
    const endHour = parseInt(bookings[idx].endTime.split(':')[0]);
    const duration = endHour - startHour;
    let totalPrice = duration * field.pricePerHour;
    
    // Add equipment costs if any
    if (bookings[idx].equipments && bookings[idx].equipments.length > 0) {
      const equipments = getDB('equipments');
      bookings[idx].equipments.forEach(item => {
        const eq = equipments.find(e => e.id === item.equipmentId);
        if (eq) {
          totalPrice += (eq.price * item.quantity);
        }
      });
    }
    bookings[idx].totalPrice = totalPrice;
  }

  setDB('bookings', bookings);
  return { success: true, data: bookings[idx] };
};

export const apiCancelBooking = async (id) => {
  await latency();
  const bookings = getDB('bookings');
  const idx = bookings.findIndex(b => b.id === id);
  if (idx === -1) throw new Error('Booking tidak ditemukan');
  
  bookings[idx].status = 'CANCELLED';
  setDB('bookings', bookings);

  const payments = getDB('payments');
  const pIdx = payments.findIndex(p => p.bookingId === id);
  if (pIdx !== -1) {
    payments[pIdx].status = 'FAILED';
    setDB('payments', payments);
  }

  return { success: true, message: 'Pemesanan dibatalkan' };
};

export const apiGetPaymentByBookingId = async (bookingId) => {
  await latency();
  const payments = getDB('payments');
  const payment = payments.find(p => p.bookingId === bookingId);
  if (!payment) throw new Error('Pembayaran tidak ditemukan');
  return { success: true, data: payment };
};

export const apiUpdatePaymentStatus = async (id, status) => {
  await latency();
  const payments = getDB('payments');
  const idx = payments.findIndex(p => p.id === id);
  if (idx === -1) throw new Error('Pembayaran tidak ditemukan');
  
  payments[idx].status = status;
  setDB('payments', payments);

  // also update booking status
  const bookings = getDB('bookings');
  const bIdx = bookings.findIndex(b => b.id === payments[idx].bookingId);
  if (bIdx !== -1) {
    bookings[bIdx].status = status === 'SUCCESS' ? 'PAID' : 'PENDING';
    setDB('bookings', bookings);
    
    // add notification
    const notifications = getDB('notifications');
    notifications.unshift({
      id: 'notif-' + Date.now(),
      userId: bookings[bIdx].userId,
      title: 'Pembayaran Dikonfirmasi!',
      message: `Status pembayaran booking Anda telah diperbarui menjadi ${status}.`,
      read: false,
      createdAt: new Date().toISOString()
    });
    setDB('notifications', notifications);
  }

  return { success: true, message: 'Status pembayaran diperbarui' };
};

export const apiSyncXenditPayment = async (bookingId) => {
  await latency();
  // Automatically succeed payment for demo/trial purposes!
  const payments = getDB('payments');
  const pIdx = payments.findIndex(p => p.bookingId === bookingId);
  if (pIdx === -1) throw new Error('Pembayaran tidak ditemukan');

  payments[pIdx].status = 'SUCCESS';
  setDB('payments', payments);

  const bookings = getDB('bookings');
  const bIdx = bookings.findIndex(b => b.id === bookingId);
  if (bIdx !== -1) {
    bookings[bIdx].status = 'PAID';
    setDB('bookings', bookings);

    const notifications = getDB('notifications');
    notifications.unshift({
      id: 'notif-' + Date.now(),
      userId: bookings[bIdx].userId,
      title: 'Pembayaran Sukses!',
      message: `Pembayaran QRIS via Xendit terverifikasi otomatis.`,
      read: false,
      createdAt: new Date().toISOString()
    });
    setDB('notifications', notifications);
  }

  return { success: true, data: { status: 'SUCCESS' }, message: 'Pembayaran berhasil disinkronisasi!' };
};

export const apiGetNotifications = async () => {
  await latency(100);
  const user = getLoggedUser();
  if (!user) throw new Error('Unauthorized');

  const notifications = getDB('notifications').filter(n => n.userId === user.id);
  const unreadCount = notifications.filter(n => !n.read).length;

  return {
    success: true,
    data: {
      notifications,
      unreadCount
    }
  };
};

export const apiMarkNotificationRead = async (id) => {
  await latency(50);
  const notifications = getDB('notifications');
  const idx = notifications.findIndex(n => n.id === id);
  if (idx !== -1) {
    notifications[idx].read = true;
    setDB('notifications', notifications);
  }
  return { success: true };
};

export const apiMarkAllNotificationsRead = async () => {
  await latency(50);
  const user = getLoggedUser();
  if (!user) throw new Error('Unauthorized');

  const notifications = getDB('notifications');
  notifications.forEach(n => {
    if (n.userId === user.id) {
      n.read = true;
    }
  });
  setDB('notifications', notifications);
  return { success: true };
};
