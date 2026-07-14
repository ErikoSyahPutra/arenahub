const express = require('express');
const { getMyEquipments, createEquipment, updateEquipment, deleteEquipment, getEquipmentsByTenant } = require('../controllers/equipment.controller');
const { verifyToken, checkRole } = require('../middlewares/auth.middleware');

const router = express.Router();

// Tenant Routes
router.get('/my', verifyToken, checkRole('TENANT_OWNER'), getMyEquipments);
router.post('/', verifyToken, checkRole('TENANT_OWNER'), createEquipment);
router.put('/:id', verifyToken, checkRole('TENANT_OWNER'), updateEquipment);
router.delete('/:id', verifyToken, checkRole('TENANT_OWNER'), deleteEquipment);

// Public Routes
router.get('/tenant/:tenantId', getEquipmentsByTenant);

module.exports = router;
