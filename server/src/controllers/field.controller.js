const prisma = require('../utils/prisma');
const { successResponse, errorResponse } = require('../utils/response');

const VALID_TYPES = ['FUTSAL', 'BADMINTON', 'BILLIARD', 'BASKETBALL', 'VOLLEYBALL', 'OTHER'];
const VALID_STATUS = ['ACTIVE', 'MAINTENANCE'];
const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;
const getOwnerTenant = (ownerId) => prisma.tenant.findFirst({ where: { ownerId } });

const ensureTenant = async (userId) => {
  const tenant = await getOwnerTenant(userId);
  return tenant;
};

const createField = async (req, res, next) => {
  try {
    const tenant = await ensureTenant(req.user.id);
    if (!tenant) return errorResponse(res, 'Tenant not found for this account.', 404);
    if (tenant.status !== 'APPROVED') return errorResponse(res, 'Tenant must be approved before creating fields.', 403);

    const { name, type, pricePerHour, openTime = '06:00', closeTime = '23:00', photo, facilities } = req.body;
    if (!name || !type || pricePerHour === undefined) return errorResponse(res, 'name, type, and pricePerHour are required.', 400);
    if (!VALID_TYPES.includes(type)) return errorResponse(res, 'Invalid field type.', 400);
    if (!TIME_REGEX.test(openTime) || !TIME_REGEX.test(closeTime) || openTime >= closeTime) return errorResponse(res, 'Invalid operating hours.', 400);

    const field = await prisma.field.create({
      data: { name: name.trim(), type, pricePerHour: Number(pricePerHour), openTime, closeTime, photo: photo || null, facilities: facilities || null, tenantId: tenant.id },
    });
    return successResponse(res, field, 'Field created successfully.', 201);
  } catch (error) {
    next(error);
  }
};

const updateField = async (req, res, next) => {
  try {
    const tenant = await ensureTenant(req.user.id);
    if (!tenant) return errorResponse(res, 'Tenant not found for this account.', 404);

    const field = await prisma.field.findUnique({ where: { id: req.params.id } });
    if (!field) return errorResponse(res, 'Field not found.', 404);
    if (field.tenantId !== tenant.id) return errorResponse(res, 'Access denied for this field.', 403);

    const { name, type, pricePerHour, openTime, closeTime, status, photo, facilities } = req.body;
    if (type && !VALID_TYPES.includes(type)) return errorResponse(res, 'Invalid field type.', 400);
    if (status && !VALID_STATUS.includes(status)) return errorResponse(res, 'Invalid field status.', 400);
    const resolvedOpen = openTime || field.openTime;
    const resolvedClose = closeTime || field.closeTime;
    if (!TIME_REGEX.test(resolvedOpen) || !TIME_REGEX.test(resolvedClose) || resolvedOpen >= resolvedClose) return errorResponse(res, 'Invalid operating hours.', 400);

    const updated = await prisma.field.update({
      where: { id: field.id },
      data: {
        ...(name && { name: name.trim() }),
        ...(type && { type }),
        ...(pricePerHour !== undefined && { pricePerHour: Number(pricePerHour) }),
        ...(openTime && { openTime }),
        ...(closeTime && { closeTime }),
        ...(status && { status }),
        ...(photo !== undefined && { photo }),
        ...(facilities !== undefined && { facilities }),
      },
    });
    return successResponse(res, updated, 'Field updated successfully.');
  } catch (error) {
    next(error);
  }
};

const deleteField = async (req, res, next) => {
  try {
    const tenant = await ensureTenant(req.user.id);
    if (!tenant) return errorResponse(res, 'Tenant not found for this account.', 404);

    const field = await prisma.field.findUnique({ where: { id: req.params.id } });
    if (!field) return errorResponse(res, 'Field not found.', 404);
    if (field.tenantId !== tenant.id) return errorResponse(res, 'Access denied for this field.', 403);

    const activeBookings = await prisma.booking.count({ where: { fieldId: field.id, status: { in: ['PENDING', 'PAID'] } } });
    if (activeBookings > 0) return errorResponse(res, 'Cannot delete field with active bookings. Set maintenance instead.', 400);

    await prisma.field.delete({ where: { id: field.id } });
    return successResponse(res, null, 'Field deleted successfully.');
  } catch (error) {
    next(error);
  }
};

const toggleMaintenance = async (req, res, next) => {
  try {
    const tenant = await ensureTenant(req.user.id);
    if (!tenant) return errorResponse(res, 'Tenant not found for this account.', 404);

    const field = await prisma.field.findUnique({ where: { id: req.params.id } });
    if (!field) return errorResponse(res, 'Field not found.', 404);
    if (field.tenantId !== tenant.id) return errorResponse(res, 'Access denied for this field.', 403);

    const updated = await prisma.field.update({
      where: { id: field.id },
      data: { status: field.status === 'ACTIVE' ? 'MAINTENANCE' : 'ACTIVE' },
    });
    return successResponse(res, updated, 'Field maintenance status updated.');
  } catch (error) {
    next(error);
  }
};

const getTenantFields = async (req, res, next) => {
  try {
    const tenant = await ensureTenant(req.user.id);
    if (!tenant) return errorResponse(res, 'Tenant not found for this account.', 404);
    const fields = await prisma.field.findMany({ where: { tenantId: tenant.id }, orderBy: { createdAt: 'desc' } });
    return successResponse(res, fields, 'Fields retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

const getFieldsByTenant = async (req, res, next) => {
  try {
    const fields = await prisma.field.findMany({
      where: { tenantId: req.params.tenantId, status: 'ACTIVE', tenant: { status: 'APPROVED' } },
      orderBy: { name: 'asc' },
    });
    return successResponse(res, fields, 'Fields retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

const getFieldById = async (req, res, next) => {
  try {
    const field = await prisma.field.findUnique({
      where: { id: req.params.id },
      include: { tenant: { select: { id: true, name: true, address: true, status: true } } },
    });
    if (!field) return errorResponse(res, 'Field not found.', 404);
    return successResponse(res, field, 'Field retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

module.exports = { createField, updateField, deleteField, toggleMaintenance, getTenantFields, getFieldsByTenant, getFieldById };
