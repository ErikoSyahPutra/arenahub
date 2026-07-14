const prisma = require('../utils/prisma');
const { successResponse, errorResponse } = require('../utils/response');
const { createNotification } = require('../utils/notification');
const { getXenditInvoice } = require('../utils/xendit');

const canAccessBooking = async (booking, user) => {
  if (user.role === 'MEGA_ADMIN') return true;
  if (user.role === 'USER') return booking.userId === user.id;
  if (user.role === 'TENANT_OWNER') {
    const tenant = await prisma.tenant.findFirst({ where: { ownerId: user.id } });
    return tenant && booking.tenantId === tenant.id;
  }
  return false;
};

const getPaymentByBookingId = async (req, res, next) => {
  try {
    const booking = await prisma.booking.findUnique({ where: { id: req.params.bookingId }, include: { payment: true } });
    if (!booking) return errorResponse(res, 'Booking not found.', 404);
    if (!(await canAccessBooking(booking, req.user))) return errorResponse(res, 'Access denied.', 403);
    if (!booking.payment) return errorResponse(res, 'Payment not found.', 404);
    return successResponse(res, booking.payment, 'Payment retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

const updatePaymentStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['PENDING', 'SUCCESS', 'FAILED', 'REFUNDED'].includes(status)) return errorResponse(res, 'Invalid payment status.', 400);

    const payment = await prisma.payment.findUnique({ where: { id: req.params.id }, include: { booking: true } });
    if (!payment) return errorResponse(res, 'Payment not found.', 404);
    if (!(await canAccessBooking(payment.booking, req.user))) return errorResponse(res, 'Access denied.', 403);

    const result = await prisma.$transaction(async (tx) => {
      const updatedPayment = await tx.payment.update({ where: { id: payment.id }, data: { status } });
      let updatedBooking = null;
      if (status === 'SUCCESS') {
        updatedBooking = await tx.booking.update({ where: { id: payment.bookingId }, data: { status: 'PAID' } });
      }
      if (status === 'REFUNDED') {
        updatedBooking = await tx.booking.update({ where: { id: payment.bookingId }, data: { status: 'CANCELLED', cancelledBy: 'REFUND' } });
      }
      return { payment: updatedPayment, booking: updatedBooking };
    });

    return successResponse(res, result, 'Payment status updated successfully.');
  } catch (error) {
    next(error);
  }
};

const xenditWebhook = async (req, res, next) => {
  try {
    const webhookToken = req.headers['x-callback-token'];
    
    // Verify webhook token if configured
    if (process.env.XENDIT_WEBHOOK_TOKEN && webhookToken !== process.env.XENDIT_WEBHOOK_TOKEN) {
      return res.status(403).json({ error: 'Invalid webhook token' });
    }

    const { external_id, status, amount } = req.body;
    
    // Xendit uses 'PAID' status for successful invoice payment
    if (status === 'PAID' || status === 'SETTLED') {
      const payment = await prisma.payment.findFirst({
        where: { bookingId: external_id }
      });

      if (payment && payment.status !== 'SUCCESS') {
        await prisma.$transaction(async (tx) => {
          await tx.payment.update({
            where: { id: payment.id },
            data: { status: 'SUCCESS' }
          });
          
          const booking = await tx.booking.update({
            where: { id: payment.bookingId },
            data: { status: 'PAID' }
          });

          // Send notification to user
          await createNotification(booking.userId, 'Pembayaran Berhasil', `Pembayaran untuk booking #${booking.id.slice(0,8)} sebesar Rp ${parseInt(amount).toLocaleString('id-ID')} via QRIS telah berhasil.`);
          
          // Send notification to tenant owner
          const tenant = await tx.tenant.findUnique({ where: { id: booking.tenantId } });
          if (tenant) {
             await createNotification(tenant.ownerId, 'Booking Baru Dibayar', `Booking #${booking.id.slice(0,8)} telah dibayar LUNAS via QRIS.`);
          }
        });
      }
    }

    // Always respond 200 OK to Xendit
    return res.status(200).json({ success: true, message: 'Webhook received' });
  } catch (error) {
    console.error('Xendit Webhook Error:', error);
    // Return 200 even on error so Xendit doesn't keep retrying unnecessarily unless it's a network issue
    return res.status(200).json({ success: false, error: 'Internal server error processing webhook' });
  }
};

const syncXenditPayment = async (req, res, next) => {
  try {
    const payment = await prisma.payment.findFirst({
      where: { bookingId: req.params.bookingId },
      include: { booking: true }
    });

    if (!payment) return errorResponse(res, 'Payment not found.', 404);
    if (!(await canAccessBooking(payment.booking, req.user))) return errorResponse(res, 'Access denied.', 403);
    if (!payment.xenditInvoiceId) return errorResponse(res, 'No Xendit invoice linked to this payment.', 400);

    // If already success, just return
    if (payment.status === 'SUCCESS') {
      return successResponse(res, payment, 'Payment is already marked as SUCCESS.');
    }

    const invoice = await getXenditInvoice(payment.xenditInvoiceId);

    if (invoice.status === 'PAID' || invoice.status === 'SETTLED') {
      const result = await prisma.$transaction(async (tx) => {
        const updatedPayment = await tx.payment.update({
          where: { id: payment.id },
          data: { status: 'SUCCESS' }
        });
        
        const booking = await tx.booking.update({
          where: { id: payment.bookingId },
          data: { status: 'PAID' }
        });

        // Send notifications
        await createNotification(booking.userId, 'Pembayaran Berhasil', `Pembayaran untuk booking #${booking.id.slice(0,8)} via QRIS telah berhasil.`);
        const tenant = await tx.tenant.findUnique({ where: { id: booking.tenantId } });
        if (tenant) {
           await createNotification(tenant.ownerId, 'Booking Baru Dibayar', `Booking #${booking.id.slice(0,8)} telah dibayar LUNAS via QRIS.`);
        }
        return updatedPayment;
      });
      return successResponse(res, result, 'Payment synced successfully. Status is now PAID.');
    } else if (invoice.status === 'EXPIRED') {
      await prisma.payment.update({ where: { id: payment.id }, data: { status: 'FAILED' }});
      await prisma.booking.update({ where: { id: payment.bookingId }, data: { status: 'CANCELLED', cancelledBy: 'SYSTEM (Expired)' }});
      return successResponse(res, payment, 'Payment expired and booking cancelled.');
    }

    return successResponse(res, payment, `Payment status in Xendit is currently ${invoice.status}.`);
  } catch (error) {
    next(error);
  }
};

module.exports = { getPaymentByBookingId, updatePaymentStatus, xenditWebhook, syncXenditPayment };
