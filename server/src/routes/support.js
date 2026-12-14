import express from 'express';
import crypto from 'crypto';
import { db } from '../config/db.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { sanitizeString } from '../utils/sanitize.js';
import { verifyToken } from '../utils/crypto.js';

const router = express.Router();

// GET /api/support - Vendor sees own tickets, Admin sees all tickets, or public lookup by ticketId
router.get('/', async (req, res) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
  const user = token ? verifyToken(token) : null;

  if (user?.role === 'admin') {
    const tickets = await db.getSupportTickets();
    return res.json({ tickets });
  }
  if (user?.role === 'vendor') {
    const tickets = await db.getSupportTickets({ vendorId: user.id });
    return res.json({ tickets });
  }

  const ticketId = sanitizeString(req.query.ticketId || '', 40).toUpperCase();
  if (!ticketId) {
    return res.status(401).json({ error: 'Provide a Ticket ID to track status, or sign in.' });
  }
  const tickets = await db.getSupportTickets({ ticketId });
  return res.json({ tickets });
});

// POST /api/support - Submit a support request / complaint / question
router.post('/', async (req, res) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
  const user = token ? verifyToken(token) : null;

  const requesterName = sanitizeString(req.body.requesterName || user?.name || '', 100);
  const requesterContact = sanitizeString(req.body.requesterContact || user?.email || '', 120);
  const category = sanitizeString(req.body.category || 'General Question', 60);
  const subject = sanitizeString(req.body.subject || '', 160);
  const message = sanitizeString(req.body.message || '', 1200);
  const vendorId = user?.role === 'vendor' ? user.id : sanitizeString(req.body.vendorId || '', 40) || null;

  if (!requesterName || !requesterContact || !subject || !message) {
    return res.status(400).json({ error: 'Name, contact details, subject, and message are required.' });
  }

  const ticketId = `SUP-2026-${crypto.randomInt(500, 999)}`;
  const created = await db.createSupportTicket({
    ticketId,
    vendorId,
    requesterName,
    requesterContact,
    category,
    subject,
    message,
    status: 'Open',
    adminResponse: '',
    respondedBy: '',
    respondedAt: null,
  });

  if (vendorId) {
    await db.createNotification({
      notificationId: `NOTIF-${Date.now()}`,
      recipientRole: 'vendor',
      recipientId: vendorId,
      type: 'support_update',
      title: `Support Ticket ${ticketId} Created`,
      message: `Your request "${subject}" has been logged with the Municipal Support Desk.`,
    });
  }

  res.status(201).json({ message: 'Support request submitted.', ticket: created });
});

// PATCH /api/support/:ticketId - Admin responds / updates status
router.patch('/:ticketId', requireRole('admin'), async (req, res) => {
  const ticketId = sanitizeString(req.params.ticketId, 40);
  const status = ['Open', 'In Progress', 'Resolved'].includes(req.body.status)
    ? req.body.status
    : 'In Progress';
  const adminResponse = sanitizeString(req.body.adminResponse || '', 1200);

  if (!adminResponse) {
    return res.status(400).json({ error: 'Please write a response for the requester.' });
  }

  const updated = await db.updateSupportTicket(ticketId, {
    status,
    adminResponse,
    respondedBy: req.user.name || 'Municipal Support Officer',
    respondedAt: new Date().toISOString(),
  });

  if (!updated) return res.status(404).json({ error: 'Support ticket not found.' });

  if (updated.vendorId) {
    await db.createNotification({
      notificationId: `NOTIF-${Date.now()}`,
      recipientRole: 'vendor',
      recipientId: updated.vendorId,
      type: 'support_update',
      title: `Support Ticket ${ticketId} Updated (${status})`,
      message: `${req.user.name}: ${adminResponse}`,
    });
  }

  res.json({ message: 'Support ticket updated.', ticket: updated });
});

export default router;
