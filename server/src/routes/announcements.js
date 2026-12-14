import express from 'express';
import { db } from '../config/db.js';
import { requireRole } from '../middleware/auth.js';
import { sanitizeString } from '../utils/sanitize.js';

const router = express.Router();

// Public/Vendor: get active announcements
router.get('/', async (req, res) => {
  const onlyActive = req.query.all !== 'true';
  const announcements = await db.getAnnouncements(onlyActive);
  res.json({ announcements });
});

// Admin: create announcement + broadcast notifications to vendors
router.post('/', requireRole('admin'), async (req, res) => {
  const title = sanitizeString(req.body.title, 160);
  const titleKn = sanitizeString(req.body.titleKn || '', 200);
  const content = sanitizeString(req.body.content, 1000);
  const contentKn = sanitizeString(req.body.contentKn || '', 1200);
  const category = sanitizeString(req.body.category || 'Municipal Notice', 60);
  const priority = ['Normal', 'Important', 'Urgent'].includes(req.body.priority)
    ? req.body.priority
    : 'Normal';

  if (!title || !content) {
    return res.status(400).json({ error: 'Announcement title and content are required.' });
  }

  const created = await db.createAnnouncement({
    announcementId: `ANN-${Date.now()}`,
    title,
    titleKn: titleKn || title,
    category,
    content,
    contentKn: contentKn || content,
    priority,
    publishedBy: req.user.name || 'Municipal Urban Vending Cell',
    isActive: true,
  });

  // Notify registered vendors
  const vendors = await db.getAllVendors();
  for (const v of vendors) {
    await db.createNotification({
      notificationId: `NOTIF-${Date.now()}-${v.vendorId.slice(-4)}`,
      recipientRole: 'vendor',
      recipientId: v.vendorId,
      type: 'announcement',
      title: `Municipal Notice: ${title}`,
      message: content.slice(0, 180) + (content.length > 180 ? '...' : ''),
    });
  }

  res.status(201).json({ message: 'Announcement published and vendors notified.', announcement: created });
});

// Admin: delete announcement
router.delete('/:announcementId', requireRole('admin'), async (req, res) => {
  await db.deleteAnnouncement(sanitizeString(req.params.announcementId, 60));
  res.json({ message: 'Announcement removed.' });
});

export default router;
