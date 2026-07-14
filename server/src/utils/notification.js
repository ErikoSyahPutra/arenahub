const prisma = require('./prisma');

/**
 * Create a notification for a user.
 * @param {string} userId - Target user ID
 * @param {string} title - Notification title
 * @param {string} message - Notification message
 */
const createNotification = async (userId, title, message) => {
  try {
    await prisma.notification.create({
      data: { userId, title, message },
    });
    console.log(`Notification sent to user ${userId}: ${title}`);
  } catch (error) {
    // Don't throw — notification failure should not break main flow
    console.error('Failed to create notification:', error.message);
  }
};

/**
 * Create notifications for multiple users.
 * @param {string[]} userIds - Target user IDs
 * @param {string} title - Notification title
 * @param {string} message - Notification message
 */
const createBulkNotifications = async (userIds, title, message) => {
  try {
    await prisma.notification.createMany({
      data: userIds.map((userId) => ({ userId, title, message })),
    });
  } catch (error) {
    console.error('Failed to create bulk notifications:', error.message);
  }
};

module.exports = { createNotification, createBulkNotifications };
