const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { successResponse, errorResponse } = require('../utils/response');

const getOwnerTenant = async (userId) => {
  return prisma.tenant.findFirst({ where: { ownerId: userId } });
};

// GET /api/equipments/my (Tenant getting their own equipments)
const getMyEquipments = async (req, res, next) => {
  try {
    const tenant = await getOwnerTenant(req.user.id);
    if (!tenant) return errorResponse(res, 'Tenant not found.', 404);

    const equipments = await prisma.equipment.findMany({
      where: { tenantId: tenant.id },
      orderBy: { createdAt: 'desc' },
    });
    return successResponse(res, equipments, 'Equipments retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

// POST /api/equipments (Tenant creating equipment)
const createEquipment = async (req, res, next) => {
  try {
    const tenant = await getOwnerTenant(req.user.id);
    if (!tenant) return errorResponse(res, 'Tenant not found.', 404);

    const { name, description, price, stock } = req.body;
    if (!name || price === undefined || stock === undefined) {
      return errorResponse(res, 'Name, price, and stock are required.', 400);
    }

    const equipment = await prisma.equipment.create({
      data: {
        name: name.trim(),
        description: description?.trim(),
        price: parseFloat(price),
        stock: parseInt(stock),
        tenantId: tenant.id,
      },
    });

    return successResponse(res, equipment, 'Equipment created successfully.', 201);
  } catch (error) {
    next(error);
  }
};

// PUT /api/equipments/:id (Tenant updating equipment)
const updateEquipment = async (req, res, next) => {
  try {
    const tenant = await getOwnerTenant(req.user.id);
    if (!tenant) return errorResponse(res, 'Tenant not found.', 404);

    const { id } = req.params;
    const { name, description, price, stock } = req.body;

    const existing = await prisma.equipment.findFirst({
      where: { id, tenantId: tenant.id },
    });

    if (!existing) return errorResponse(res, 'Equipment not found or unauthorized.', 404);

    const equipment = await prisma.equipment.update({
      where: { id },
      data: {
        ...(name && { name: name.trim() }),
        ...(description !== undefined && { description: description?.trim() }),
        ...(price !== undefined && { price: parseFloat(price) }),
        ...(stock !== undefined && { stock: parseInt(stock) }),
      },
    });

    return successResponse(res, equipment, 'Equipment updated successfully.');
  } catch (error) {
    next(error);
  }
};

// DELETE /api/equipments/:id (Tenant deleting equipment)
const deleteEquipment = async (req, res, next) => {
  try {
    const tenant = await getOwnerTenant(req.user.id);
    if (!tenant) return errorResponse(res, 'Tenant not found.', 404);

    const { id } = req.params;
    const existing = await prisma.equipment.findFirst({
      where: { id, tenantId: tenant.id },
    });

    if (!existing) return errorResponse(res, 'Equipment not found or unauthorized.', 404);

    await prisma.equipment.delete({ where: { id } });
    return successResponse(res, null, 'Equipment deleted successfully.');
  } catch (error) {
    next(error);
  }
};

// GET /api/equipments/tenant/:tenantId (Public route to see tenant equipments)
const getEquipmentsByTenant = async (req, res, next) => {
  try {
    const { tenantId } = req.params;
    const equipments = await prisma.equipment.findMany({
      where: { tenantId },
      orderBy: { name: 'asc' },
    });
    return successResponse(res, equipments, 'Tenant equipments retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

module.exports = { getMyEquipments, createEquipment, updateEquipment, deleteEquipment, getEquipmentsByTenant };
