import { asyncHandler } from '../utils/asyncHandler.js';
import * as notificationService from '../services/notificationService.js';

export const listNotifications = asyncHandler(async (req, res) => {
  const data = await notificationService.getUserNotifications(req.user._id);
  res.status(200).json({
    success: true,
    data,
  });
});

export const markAsRead = asyncHandler(async (req, res) => {
  const notification = await notificationService.markNotificationRead(
    req.params.id,
    req.user._id
  );
  res.status(200).json({
    success: true,
    data: { notification },
  });
});

export const markAllAsRead = asyncHandler(async (req, res) => {
  await notificationService.markAllNotificationsRead(req.user._id);
  res.status(200).json({
    success: true,
    message: 'All notifications marked as read.',
  });
});
