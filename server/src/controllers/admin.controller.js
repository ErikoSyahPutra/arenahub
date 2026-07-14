const prisma = require('../utils/prisma');
const { successResponse, errorResponse } = require('../utils/response');
const { createNotification } = require('../utils/notification');

const getAllTenants = async (req, res, next) => {
  try {
    const where = req.query.status ? { status: req.query.status } : {};
    const tenants = await prisma.tenant.findMany({
      where,
      include: {
        owner: { select: { id: true, name: true, email: true } },
        _count: { select: { fields: true, bookings: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return successResponse(res, tenants, 'Tenants retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

const approveTenant = async (req, res, next) => {
  try {
    const tenant = await prisma.tenant.findUnique({ where: { id: req.params.id } });
    if (!tenant) return errorResponse(res, 'Tenant not found.', 404);

    const updated = await prisma.tenant.update({
      where: { id: req.params.id },
      data: { status: 'APPROVED' },
      include: { owner: { select: { id: true, name: true, email: true } } },
    });
    await createNotification(updated.owner.id || updated.ownerId, 'Tenant Disetujui ✅', `Selamat! GOR "${updated.name}" telah disetujui oleh admin. Anda sekarang bisa mulai menambahkan lapangan.`);
    return successResponse(res, updated, 'Tenant approved successfully.');
  } catch (error) {
    next(error);
  }
};

const rejectTenant = async (req, res, next) => {
  try {
    const tenant = await prisma.tenant.findUnique({ where: { id: req.params.id } });
    if (!tenant) return errorResponse(res, 'Tenant not found.', 404);

    const updated = await prisma.tenant.update({
      where: { id: req.params.id },
      data: { status: 'REJECTED' },
      include: { owner: { select: { id: true, name: true, email: true } } },
    });
    await createNotification(updated.owner.id || updated.ownerId, 'Tenant Ditolak ❌', `Maaf, pendaftaran GOR "${updated.name}" ditolak oleh admin. Silakan hubungi admin untuk info lebih lanjut.`);
    return successResponse(res, updated, 'Tenant rejected successfully.');
  } catch (error) {
    next(error);
  }
};

const getGlobalStats = async (req, res, next) => {
  try {
    const totalBookings = await prisma.booking.count();
    const revenue = await prisma.payment.aggregate({ where: { status: 'SUCCESS' }, _sum: { amount: true } });
    const totalRevenue = Number(revenue._sum.amount || 0);

    const start = new Date();
    start.setDate(start.getDate() - 6);
    start.setHours(0, 0, 0, 0);

    const recent = await prisma.booking.findMany({ where: { createdAt: { gte: start } }, select: { createdAt: true } });
    const map = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      map[d.toISOString().slice(0, 10)] = 0;
    }
    recent.forEach((b) => {
      const key = b.createdAt.toISOString().slice(0, 10);
      if (map[key] !== undefined) map[key] += 1;
    });
    const rate = Number(process.env.PLATFORM_COMMISSION || 0.1);
    const platformProfit = totalRevenue * rate;
    const tenantPayout = totalRevenue - platformProfit;

    return successResponse(res, {
      totalBookings,
      totalRevenue,
      platformProfit,
      tenantPayout,
      bookingsPerDay: Object.entries(map).map(([date, count]) => ({ date, count })),
    }, 'Global stats retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllTenants, approveTenant, rejectTenant, getGlobalStats };
