const express = require('express');
const { getPaymentByBookingId, updatePaymentStatus, xenditWebhook, syncXenditPayment } = require('../controllers/payment.controller');
const { verifyToken, checkRole } = require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/booking/:bookingId', verifyToken, getPaymentByBookingId);
router.get('/booking/:bookingId/sync-xendit', verifyToken, syncXenditPayment);
router.patch('/:id/status', verifyToken, checkRole('MEGA_ADMIN', 'TENANT_OWNER'), updatePaymentStatus);
router.post('/xendit-callback', xenditWebhook); // Webhook is public (verified by token)

module.exports = router;
