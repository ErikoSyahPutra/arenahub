export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(Number(amount || 0));
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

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
  OTHER: '🏟️ Lainnya',
};

export const generateTimeSlots = (openTime = '06:00', closeTime = '23:00') => {
  const slots = [];
  const [openH] = openTime.split(':').map(Number);
  const [closeH] = closeTime.split(':').map(Number);

  for (let h = openH; h < closeH; h += 1) {
    const start = `${String(h).padStart(2, '0')}:00`;
    const end = `${String(h + 1).padStart(2, '0')}:00`;
    slots.push({ start, end, label: `${start} - ${end}` });
  }

  return slots;
};

export const isSlotBooked = (slot, bookedSlots = []) => {
  return bookedSlots.some((booked) => slot.start < booked.endTime && slot.end > booked.startTime);
};
