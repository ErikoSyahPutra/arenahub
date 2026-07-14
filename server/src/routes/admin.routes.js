const express = require('express');
const { getAllTenants, approveTenant, rejectTenant, getGlobalStats } = require('../controllers/admin.controller');
const { verifyToken, checkRole } = require('../middlewares/auth.middleware');

const router = express.Router();
router.use(verifyToken, checkRole('MEGA_ADMIN'));

router.get('/tenants', getAllTenants);
router.patch('/tenants/:id/approve', approveTenant);
router.patch('/tenants/:id/reject', rejectTenant);
router.get('/stats', getGlobalStats);

module.exports = router;
