import express from 'express';
import { db } from '../config/db.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// GET /api/notifications - Current authenticated user's notifications
router.get('/', authenticate, async (req, res) => {
  const notifications = await db.getNotifications(req.user.role, req.user.id);
  const unreadCount = notifications.filter((n) => !n.isRead).length;
  res.json({ notifications, unreadCount });
});

// PATCH /api/notifications/read - Mark one or all notifications read
router.patch('/read', authenticate, async (req, res) => {
  await db.markNotificationsRead(req.user.role, req.user.id, req.body?.notificationId || null);
  res.json({ message: 'Notifications marked as read.' });
});

export default router;
