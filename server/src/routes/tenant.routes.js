const express = require('express');
const { registerTenant, getMyTenant, updateTenant, getAllApprovedTenants, getTenantById, getTenantStats, getTenantBySlug } = require('../controllers/tenant.controller');
const { verifyToken, checkRole } = require('../middlewares/auth.middleware');

const router = express.Router();

router.post('/register', verifyToken, checkRole('TENANT_OWNER'), registerTenant);
router.get('/my/stats', verifyToken, checkRole('TENANT_OWNER'), getTenantStats);
router.get('/my', verifyToken, checkRole('TENANT_OWNER'), getMyTenant);
router.put('/my', verifyToken, checkRole('TENANT_OWNER'), updateTenant);
router.get('/', getAllApprovedTenants);
router.get('/slug/:slug', getTenantBySlug);
router.get('/:id', getTenantById);

module.exports = router;
