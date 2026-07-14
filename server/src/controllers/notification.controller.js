const prisma = require('../utils/prisma');
const { successResponse, errorResponse } = require('../utils/response');

const getMyNotifications = async (req, res, next) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    const unreadCount = await prisma.notification.count({
      where: { userId: req.user.id, read: false },
    });
    return successResponse(res, { notifications, unreadCount }, 'Notifications retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

const markAsRead = async (req, res, next) => {
  try {
    const notification = await prisma.notification.findUnique({ where: { id: req.params.id } });
    if (!notification) return errorResponse(res, 'Notification not found.', 404);
    if (notification.userId !== req.user.id) return errorResponse(res, 'Access denied.', 403);

    const updated = await prisma.notification.update({
      where: { id: req.params.id },
      data: { read: true },
    });
    return successResponse(res, updated, 'Notification marked as read.');
  } catch (error) {
    next(error);
  }
};

const markAllAsRead = async (req, res, next) => {
  try {
    await prisma.notification.updateMany({
      where: { userId: req.user.id, read: false },
      data: { read: true },
    });
    return successResponse(res, null, 'All notifications marked as read.');
  } catch (error) {
    next(error);
  }
};

module.exports = { getMyNotifications, markAsRead, markAllAsRead };
