const prisma = require('../utils/prisma');
const { successResponse, errorResponse } = require('../utils/response');

const getOwnerTenant = (ownerId) => prisma.tenant.findFirst({ where: { ownerId } });

const registerTenant = async (req, res, next) => {
  try {
    const { name, address, photo, description } = req.body;
    if (!name || !address) return errorResponse(res, 'Tenant name and address are required.', 400);

    const existing = await getOwnerTenant(req.user.id);
    if (existing) return errorResponse(res, 'This account already owns a tenant.', 409);

    const tenant = await prisma.tenant.create({
      data: { name: name.trim(), address: address.trim(), photo: photo || null, description: description || null, ownerId: req.user.id },
    });
    return successResponse(res, tenant, 'Tenant registered. Waiting for admin approval.', 201);
  } catch (error) {
    next(error);
  }
};

const getMyTenant = async (req, res, next) => {
  try {
    const tenant = await prisma.tenant.findFirst({
      where: { ownerId: req.user.id },
      include: { fields: true, _count: { select: { bookings: true, fields: true } } },
    });
    if (!tenant) return errorResponse(res, 'Tenant not found for this account.', 404);
    return successResponse(res, tenant, 'Tenant retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

const updateTenant = async (req, res, next) => {
  try {
    const tenant = await getOwnerTenant(req.user.id);
    if (!tenant) return errorResponse(res, 'Tenant not found for this account.', 404);

    const { name, address, photo, description, slug, theme } = req.body;
    
    // Check if slug is unique
    if (slug) {
      const existingSlug = await prisma.tenant.findUnique({ where: { slug } });
      if (existingSlug && existingSlug.id !== tenant.id) {
        return errorResponse(res, 'Subdomain (slug) ini sudah digunakan tenant lain.', 409);
      }
    }

    const updated = await prisma.tenant.update({
      where: { id: tenant.id },
      data: {
        ...(name && { name: name.trim() }),
        ...(address && { address: address.trim() }),
        ...(photo !== undefined && { photo }),
        ...(description !== undefined && { description }),
        ...(slug !== undefined && { slug: slug.trim().toLowerCase() }),
        ...(theme !== undefined && { theme }),
      },
    });
    return successResponse(res, updated, 'Tenant updated successfully.');
  } catch (error) {
    next(error);
  }
};

const getAllApprovedTenants = async (req, res, next) => {
  try {
    const { search } = req.query;
    const tenants = await prisma.tenant.findMany({
      where: {
        status: 'APPROVED',
        ...(search && { name: { contains: search, mode: 'insensitive' } }),
      },
      include: { _count: { select: { fields: true, bookings: true } } },
      orderBy: { name: 'asc' },
    });
    return successResponse(res, tenants, 'Tenants retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

const getTenantById = async (req, res, next) => {
  try {
    const tenant = await prisma.tenant.findFirst({
      where: { id: req.params.id, status: 'APPROVED' },
      include: { fields: { where: { status: 'ACTIVE' }, orderBy: { name: 'asc' } } },
    });
    if (!tenant) return errorResponse(res, 'Tenant not found or not approved.', 404);
    return successResponse(res, tenant, 'Tenant retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

const getTenantStats = async (req, res, next) => {
  try {
    const tenant = await getOwnerTenant(req.user.id);
    if (!tenant) return errorResponse(res, 'Tenant not found for this account.', 404);

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const [todayBookings, totalFields, revenue] = await Promise.all([
      prisma.booking.count({ where: { tenantId: tenant.id, date: { gte: todayStart, lte: todayEnd } } }),
      prisma.field.count({ where: { tenantId: tenant.id } }),
      prisma.payment.aggregate({ where: { status: 'SUCCESS', booking: { tenantId: tenant.id, date: { gte: monthStart } } }, _sum: { amount: true } }),
    ]);

    const gross = Number(revenue._sum.amount || 0);
    const rate = Number(process.env.PLATFORM_COMMISSION || 0.1);
    return successResponse(res, {
      todayBookings,
      totalFields,
      monthlyRevenue: { gross, commissionRate: rate, commissionAmount: gross * rate, net: gross - gross * rate },
    }, 'Tenant stats retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

const getTenantBySlug = async (req, res, next) => {
  try {
    const tenant = await prisma.tenant.findUnique({
      where: { slug: req.params.slug, status: 'APPROVED' },
      include: { fields: { where: { status: 'ACTIVE' }, orderBy: { name: 'asc' } } },
    });
    if (!tenant) return errorResponse(res, 'Tenant not found.', 404);
    return successResponse(res, tenant, 'Tenant retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

module.exports = { registerTenant, getMyTenant, updateTenant, getAllApprovedTenants, getTenantById, getTenantStats, getTenantBySlug };
