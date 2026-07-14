const express = require('express');
const { getMyNotifications, markAsRead, markAllAsRead } = require('../controllers/notification.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

const router = express.Router();
router.use(verifyToken);

router.get('/', getMyNotifications);
router.patch('/read-all', markAllAsRead);
router.patch('/:id/read', markAsRead);

module.exports = router;
