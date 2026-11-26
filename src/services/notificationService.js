import mongoose from 'mongoose';
import { Notification } from '../models/Notification.js';
import { ApiError } from '../utils/ApiError.js';

export async function getUserNotifications(userId) {
  const [notifications, unreadCount] = await Promise.all([
    Notification.find({ recipientId: userId })
      .sort({ createdAt: -1 })
      .limit(30)
      .lean(),
    Notification.countDocuments({ recipientId: userId, isRead: false }),
  ]);

  return { notifications, unreadCount };
}

export async function markNotificationRead(notificationId, userId) {
  if (!mongoose.Types.ObjectId.isValid(notificationId)) {
    throw new ApiError(400, 'Invalid notification id.');
  }

  const notification = await Notification.findOneAndUpdate(
    { _id: notificationId, recipientId: userId },
    { isRead: true },
    { new: true }
  ).lean();

  if (!notification) {
    throw new ApiError(404, 'Notification not found.');
  }

  return notification;
}

export async function markAllNotificationsRead(userId) {
  await Notification.updateMany(
    { recipientId: userId, isRead: false },
    { isRead: true }
  );
}
