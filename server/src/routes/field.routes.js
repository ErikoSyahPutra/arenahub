const express = require('express');
const { createField, updateField, deleteField, toggleMaintenance, getTenantFields, getFieldsByTenant, getFieldById } = require('../controllers/field.controller');
const { verifyToken, checkRole } = require('../middlewares/auth.middleware');

const router = express.Router();

router.post('/', verifyToken, checkRole('TENANT_OWNER'), createField);
router.get('/my', verifyToken, checkRole('TENANT_OWNER'), getTenantFields);
router.get('/tenant/:tenantId', getFieldsByTenant);
router.put('/:id', verifyToken, checkRole('TENANT_OWNER'), updateField);
router.delete('/:id', verifyToken, checkRole('TENANT_OWNER'), deleteField);
router.patch('/:id/maintenance', verifyToken, checkRole('TENANT_OWNER'), toggleMaintenance);
router.get('/:id', getFieldById);

module.exports = router;
