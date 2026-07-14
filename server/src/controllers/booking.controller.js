const prisma = require('../utils/prisma');
const { successResponse, errorResponse } = require('../utils/response');
const { createNotification } = require('../utils/notification');
const { createXenditInvoice } = require('../utils/xendit');

const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;
const overlaps = (s1, e1, s2, e2) => s1 < e2 && e1 > s2;

const dayRange = (dateStr) => {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return null;
  const start = new Date(dateStr);
  start.setHours(0, 0, 0, 0);
  const end = new Date(dateStr);
  end.setHours(23, 59, 59, 999);
  return { start, end };
};

const hourDiff = (start, end) => {
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  return (eh * 60 + em - (sh * 60 + sm)) / 60;
};

const checkAvailability = async (req, res, next) => {
  try {
    const { fieldId, date } = req.query;
    if (!fieldId || !date) return errorResponse(res, 'fieldId and date are required.', 400);
    const range = dayRange(date);
    if (!range) return errorResponse(res, 'Invalid date format.', 400);

    const field = await prisma.field.findUnique({ where: { id: fieldId } });
    if (!field) return errorResponse(res, 'Field not found.', 404);

    const bookedSlots = await prisma.booking.findMany({
      where: { fieldId, date: { gte: range.start, lte: range.end }, status: { in: ['PENDING', 'PAID'] } },
      select: { id: true, startTime: true, endTime: true, status: true },
      orderBy: { startTime: 'asc' },
    });

    return successResponse(res, { field, date, bookedSlots }, 'Availability retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

const createBooking = async (req, res, next) => {
  try {
    const { fieldId, date, startTime, endTime, equipments, paymentMethod } = req.body;
    if (!fieldId || !date || !startTime || !endTime) return errorResponse(res, 'fieldId, date, startTime, and endTime are required.', 400);
    if (!TIME_REGEX.test(startTime) || !TIME_REGEX.test(endTime) || startTime >= endTime) return errorResponse(res, 'Invalid time range.', 400);

    const range = dayRange(date);
    if (!range) return errorResponse(res, 'Invalid date format.', 400);

    const field = await prisma.field.findUnique({ where: { id: fieldId }, include: { tenant: true } });
    if (!field) return errorResponse(res, 'Field not found.', 404);
    if (field.status !== 'ACTIVE') return errorResponse(res, 'Field is under maintenance.', 400);
    if (field.tenant.status !== 'APPROVED') return errorResponse(res, 'Tenant is not approved.', 400);
    if (startTime < field.openTime || endTime > field.closeTime) {
      return errorResponse(res, `Booking must be within operating hours ${field.openTime} - ${field.closeTime}.`, 400);
    }

    const existing = await prisma.booking.findMany({
      where: { fieldId, date: { gte: range.start, lte: range.end }, status: { in: ['PENDING', 'PAID'] } },
      select: { startTime: true, endTime: true },
    });
    const conflict = existing.find((b) => overlaps(startTime, endTime, b.startTime, b.endTime));
    if (conflict) return errorResponse(res, `Slot overlaps with ${conflict.startTime} - ${conflict.endTime}.`, 409);

    // Parse and validate equipments if provided
    let equipmentsData = [];
    let equipmentsCost = 0;
    if (equipments && Array.isArray(equipments) && equipments.length > 0) {
      // Find overlapping bookings across ALL fields of this tenant to check equipment stock
      const overlappingTenantBookings = await prisma.booking.findMany({
        where: { tenantId: field.tenantId, date: { gte: range.start, lte: range.end }, status: { in: ['PENDING', 'PAID'] } },
        include: { equipments: true },
      });
      const actualOverlaps = overlappingTenantBookings.filter((b) => overlaps(startTime, endTime, b.startTime, b.endTime));

      for (const eq of equipments) {
        if (!eq.equipmentId || !eq.quantity || eq.quantity <= 0) continue;
        const eqDb = await prisma.equipment.findFirst({ where: { id: eq.equipmentId, tenantId: field.tenantId } });
        if (!eqDb) return errorResponse(res, `Equipment with ID ${eq.equipmentId} not found.`, 404);

        // Calculate currently used stock during this time overlap
        let usedStock = 0;
        for (const b of actualOverlaps) {
          const usedEq = b.equipments.find(e => e.equipmentId === eqDb.id);
          if (usedEq) usedStock += usedEq.quantity;
        }

        if (usedStock + eq.quantity > eqDb.stock) {
          return errorResponse(res, `Stock for ${eqDb.name} is insufficient. Max available for this timeslot is ${eqDb.stock - usedStock}.`, 400);
        }

        equipmentsCost += (Number(eqDb.price) * eq.quantity);
        equipmentsData.push({
          equipmentId: eqDb.id,
          quantity: eq.quantity,
          price: eqDb.price
        });
      }
    }

    const duration = hourDiff(startTime, endTime);
    const totalPrice = Number((duration * Number(field.pricePerHour) + equipmentsCost).toFixed(2));
    const method = paymentMethod === 'QRIS_XENDIT' ? 'QRIS_XENDIT' : 'CASH';

    const result = await prisma.$transaction(async (tx) => {
      const booking = await tx.booking.create({
        data: { 
          userId: req.user.id, 
          fieldId, 
          tenantId: field.tenantId, 
          date: range.start, 
          startTime, 
          endTime, 
          totalPrice, 
          status: 'PENDING',
          equipments: equipmentsData.length > 0 ? {
            create: equipmentsData
          } : undefined
        },
      });

      // Dummy payment row first
      const payment = await tx.payment.create({
        data: { 
          bookingId: booking.id, 
          amount: totalPrice, 
          status: 'PENDING',
          method: method
        },
      });
      return { booking, payment };
    });

    // If QRIS, call Xendit
    if (method === 'QRIS_XENDIT') {
      try {
        const invoice = await createXenditInvoice(result.booking.id, totalPrice, req.user.email, req.user.name);
        
        const updatedPayment = await prisma.payment.update({
          where: { id: result.payment.id },
          data: { 
            paymentLink: invoice.invoiceUrl,
            xenditInvoiceId: invoice.id 
          }
        });
        result.payment = updatedPayment;
      } catch (invoiceError) {
        // If Xendit fails, we should ideally rollback or fallback to CASH
        console.error('Failed to create invoice, falling back to CASH', invoiceError);
        const updatedPayment = await prisma.payment.update({
          where: { id: result.payment.id },
          data: { method: 'CASH', paymentLink: null }
        });
        result.payment = updatedPayment;
        result.message = 'Gagal memproses QRIS. Metode pembayaran dialihkan ke Cash (Bayar di Tempat).';
      }
    }

    return successResponse(res, result, result.message || 'Booking created successfully.', 201);
  } catch (error) {
    next(error);
  }
};

const getUserBookings = async (req, res, next) => {
  try {
    const bookings = await prisma.booking.findMany({
      where: { userId: req.user.id },
      include: { field: true, tenant: true, payment: true },
      orderBy: { createdAt: 'desc' },
    });
    return successResponse(res, bookings, 'Bookings retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

const getTenantBookings = async (req, res, next) => {
  try {
    const tenant = await prisma.tenant.findFirst({ where: { ownerId: req.user.id } });
    if (!tenant) return errorResponse(res, 'Tenant not found for this account.', 404);

    const where = { tenantId: tenant.id };
    if (req.query.date) {
      const range = dayRange(req.query.date);
      if (!range) return errorResponse(res, 'Invalid date format.', 400);
      where.date = { gte: range.start, lte: range.end };
    }

    const bookings = await prisma.booking.findMany({
      where,
      include: { field: true, user: { select: { id: true, name: true, email: true } }, payment: true },
      orderBy: [{ date: 'desc' }, { startTime: 'asc' }],
    });
    return successResponse(res, bookings, 'Tenant bookings retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

const getBookingById = async (req, res, next) => {
  try {
    const booking = await prisma.booking.findUnique({
      where: { id: req.params.id },
      include: { field: true, tenant: true, payment: true, user: { select: { id: true, name: true, email: true } } },
    });
    if (!booking) return errorResponse(res, 'Booking not found.', 404);

    if (req.user.role === 'USER' && booking.userId !== req.user.id) return errorResponse(res, 'Access denied.', 403);
    if (req.user.role === 'TENANT_OWNER') {
      const tenant = await prisma.tenant.findFirst({ where: { ownerId: req.user.id } });
      if (!tenant || booking.tenantId !== tenant.id) return errorResponse(res, 'Access denied.', 403);
    }

    return successResponse(res, booking, 'Booking retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

const cancelBooking = async (req, res, next) => {
  try {
    const booking = await prisma.booking.findUnique({
      where: { id: req.params.id },
      include: { payment: true, user: true, field: true },
    });
    if (!booking) return errorResponse(res, 'Booking not found.', 404);
    if (booking.status === 'CANCELLED') return errorResponse(res, 'Booking already cancelled.', 400);

    let cancelledBy = 'USER';
    if (req.user.role === 'USER') {
      if (booking.userId !== req.user.id) return errorResponse(res, 'Access denied.', 403);
      if (booking.status !== 'PENDING') return errorResponse(res, 'Users can only cancel PENDING bookings.', 400);
    } else if (req.user.role === 'TENANT_OWNER') {
      const tenant = await prisma.tenant.findFirst({ where: { ownerId: req.user.id } });
      if (!tenant || booking.tenantId !== tenant.id) return errorResponse(res, 'Access denied.', 403);
      cancelledBy = 'TENANT';
    } else if (req.user.role === 'MEGA_ADMIN') {
      cancelledBy = 'ADMIN';
    }

    const result = await prisma.$transaction(async (tx) => {
      const updatedBooking = await tx.booking.update({ where: { id: booking.id }, data: { status: 'CANCELLED', cancelledBy } });
      const updatedPayment = booking.payment
        ? await tx.payment.update({ where: { id: booking.payment.id }, data: { status: cancelledBy === 'TENANT' ? 'REFUNDED' : 'REFUNDED' } })
        : null;
      return { booking: updatedBooking, payment: updatedPayment };
    });

    // Send in-app notification to the user
    const notifTitle = cancelledBy === 'TENANT'
      ? 'Booking Dibatalkan oleh Pemilik GOR'
      : cancelledBy === 'ADMIN'
        ? 'Booking Dibatalkan oleh Admin'
        : 'Booking Berhasil Dibatalkan';
    const notifMsg = `Booking Anda di lapangan "${booking.field.name}" pada ${booking.date.toISOString().slice(0, 10)} (${booking.startTime}-${booking.endTime}) telah dibatalkan. ${
      cancelledBy === 'TENANT' ? 'Pembayaran akan direfund.' : ''
    }`.trim();
    await createNotification(booking.userId, notifTitle, notifMsg);
    return successResponse(res, result, 'Booking cancelled successfully.');
  } catch (error) {
    next(error);
  }
};

module.exports = { checkAvailability, createBooking, getUserBookings, getTenantBookings, getBookingById, cancelBooking };
