const express = require('express');
const { checkAvailability, createBooking, getUserBookings, getTenantBookings, getBookingById, cancelBooking } = require('../controllers/booking.controller');
const { verifyToken, checkRole } = require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/availability', checkAvailability);
router.post('/', verifyToken, checkRole('USER'), createBooking);
router.get('/my', verifyToken, getUserBookings);
router.get('/tenant', verifyToken, checkRole('TENANT_OWNER'), getTenantBookings);
router.get('/:id', verifyToken, getBookingById);
router.patch('/:id/cancel', verifyToken, cancelBooking);

module.exports = router;
