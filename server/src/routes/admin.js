import express from 'express';
import { db } from '../config/db.js';
import { requireRole } from '../middleware/auth.js';
import { sanitizeString } from '../utils/sanitize.js';
import { sanitizeVendorForVendor } from './auth.js';

const router = express.Router();

// All routes in /api/admin require authenticated admin role
router.use(requireRole('admin'));

// GET /api/admin/overview - Statistics, chart data, recent registrations
router.get('/overview', async (req, res) => {
  try {
    const vendors = await db.getAllVendors();
    const tickets = await db.getSupportTickets();
    const announcements = await db.getAnnouncements(false);

    const total = vendors.length;
    const approved = vendors.filter((v) => v.status === 'Approved').length;
    const pending = vendors.filter((v) => v.status === 'Pending').length;
    const rejected = vendors.filter((v) => v.status === 'Rejected').length;
    const deactivated = vendors.filter((v) => v.isActive === false).length;

    const byCategoryMap = {};
    const byCityMap = {};
    for (const v of vendors) {
      byCategoryMap[v.category] = (byCategoryMap[v.category] || 0) + 1;
      byCityMap[v.city] = (byCityMap[v.city] || 0) + 1;
    }

    const byCategory = Object.entries(byCategoryMap).map(([name, count]) => ({ name, count }));
    const byCity = Object.entries(byCityMap).map(([name, count]) => ({ name, count }));

    res.json({
      stats: {
        total,
        approved,
        pending,
        rejected,
        deactivated,
        openTickets: tickets.filter((t) => t.status !== 'Resolved').length,
        activeAnnouncements: announcements.filter((a) => a.isActive).length,
      },
      charts: {
        byCategory,
        byCity,
        statusBreakdown: [
          { label: 'Approved', count: approved, color: '#14533C' },
          { label: 'Pending', count: pending, color: '#C2820A' },
          { label: 'Rejected', count: rejected, color: '#B42318' },
        ],
      },
      recentRegistrations: vendors.slice(0, 5).map(sanitizeVendorForVendor),
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load admin overview.' });
  }
});

// GET /api/admin/vendors - List & filter all vendors (including Pending & Rejected)
router.get('/vendors', async (req, res) => {
  try {
    const search = sanitizeString(req.query.search || '', 100).toLowerCase();
    const status = sanitizeString(req.query.status || '', 40);
    const category = sanitizeString(req.query.category || '', 100);

    let list = await db.getAllVendors();
    if (status && status !== 'All') {
      list = list.filter((v) => v.status === status);
    }
    if (category && category !== 'All') {
      list = list.filter((v) => v.category === category);
    }
    if (search) {
      list = list.filter(
        (v) =>
          v.vendorId.toLowerCase().includes(search) ||
          v.fullName.toLowerCase().includes(search) ||
          v.businessName.toLowerCase().includes(search) ||
          v.locality.toLowerCase().includes(search) ||
          v.mobile.includes(search)
      );
    }

    res.json({ vendors: list.map(sanitizeVendorForVendor) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve vendor records.' });
  }
});

// GET /api/admin/vendors/:vendorId - View individual vendor details & uploaded documents
router.get('/vendors/:vendorId', async (req, res) => {
  const vendor = await db.findVendorById(sanitizeString(req.params.vendorId, 40));
  if (!vendor) return res.status(404).json({ error: 'Vendor record not found.' });
  res.json({ vendor: sanitizeVendorForVendor(vendor) });
});

// PATCH /api/admin/vendors/:vendorId/status - Approve, Reject with reason, or Request Missing Docs
router.patch('/vendors/:vendorId/status', async (req, res) => {
  try {
    const vendorId = sanitizeString(req.params.vendorId, 40);
    const status = sanitizeString(req.body.status, 20);
    const rejectionReason = sanitizeString(req.body.rejectionReason || '', 400);
    const missingDocumentNote = sanitizeString(req.body.missingDocumentNote || '', 400);

    const vendor = await db.findVendorById(vendorId);
    if (!vendor) return res.status(404).json({ error: 'Vendor not found.' });

    if (!['Approved', 'Rejected', 'Pending'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status value.' });
    }
    if (status === 'Rejected' && !rejectionReason) {
      return res.status(400).json({ error: 'Please provide a clear rejection reason for the vendor.' });
    }

    const updatedDocs =
      status === 'Approved'
        ? (vendor.documents || []).map((d) => ({ ...d, verified: true }))
        : vendor.documents;

    const updated = await db.updateVendor(vendorId, {
      status,
      rejectionReason: status === 'Rejected' ? rejectionReason : '',
      missingDocumentNote: status === 'Approved' ? '' : missingDocumentNote,
      documents: updatedDocs,
      reviewedBy: req.user.name || 'Municipal Administrator',
      reviewedAt: new Date().toISOString(),
    });

    // Notify vendor immediately
    if (status === 'Approved') {
      await db.createNotification({
        notificationId: `NOTIF-${Date.now()}`,
        recipientRole: 'vendor',
        recipientId: vendorId,
        type: 'application_approved',
        title: 'Application Approved',
        message: `Congratulations! Your registration (${vendorId}) for "${vendor.businessName}" has been approved by ${req.user.name}. Your stall is now live in the customer directory.`,
      });
    } else if (status === 'Rejected') {
      await db.createNotification({
        notificationId: `NOTIF-${Date.now()}`,
        recipientRole: 'vendor',
        recipientId: vendorId,
        type: 'application_rejected',
        title: 'Application Rejected',
        message: `Your application (${vendorId}) was rejected by ${req.user.name}. Reason: ${rejectionReason}`,
      });
    } else if (missingDocumentNote) {
      await db.createNotification({
        notificationId: `NOTIF-${Date.now()}`,
        recipientRole: 'vendor',
        recipientId: vendorId,
        type: 'missing_documents',
        title: 'Additional Document Requested',
        message: `Municipal Officer note for ${vendorId}: ${missingDocumentNote}`,
      });
    }

    return res.json({
      message: `Application ${vendorId} updated to ${status}.`,
      vendor: sanitizeVendorForVendor(updated),
    });
  } catch (err) {
    console.error('Status update error:', err);
    return res.status(500).json({ error: 'Failed to update application status.' });
  }
});

// PATCH /api/admin/vendors/:vendorId/missing-docs - Send missing document notice
router.patch('/vendors/:vendorId/missing-docs', async (req, res) => {
  const vendorId = sanitizeString(req.params.vendorId, 40);
  const note = sanitizeString(req.body.note || '', 400);
  if (!note) return res.status(400).json({ error: 'Please specify which document is missing or unclear.' });

  const vendor = await db.findVendorById(vendorId);
  if (!vendor) return res.status(404).json({ error: 'Vendor not found.' });

  const updated = await db.updateVendor(vendorId, { missingDocumentNote: note });
  await db.createNotification({
    notificationId: `NOTIF-${Date.now()}`,
    recipientRole: 'vendor',
    recipientId: vendorId,
    type: 'missing_documents',
    title: 'Missing / Unclear Document Notice',
    message: note,
  });

  return res.json({ message: 'Missing document notice sent to vendor.', vendor: sanitizeVendorForVendor(updated) });
});

// PUT /api/admin/vendors/:vendorId - Edit or deactivate/activate vendor record
router.put('/vendors/:vendorId', async (req, res) => {
  const vendorId = sanitizeString(req.params.vendorId, 40);
  const vendor = await db.findVendorById(vendorId);
  if (!vendor) return res.status(404).json({ error: 'Vendor not found.' });

  const updates = {};
  if (req.body.businessName !== undefined) updates.businessName = sanitizeString(req.body.businessName, 120);
  if (req.body.category !== undefined) updates.category = sanitizeString(req.body.category, 80);
  if (req.body.city !== undefined) updates.city = sanitizeString(req.body.city, 80);
  if (req.body.locality !== undefined) updates.locality = sanitizeString(req.body.locality, 80);
  if (req.body.address !== undefined) updates.address = sanitizeString(req.body.address, 240);
  if (req.body.operatingHours !== undefined) updates.operatingHours = sanitizeString(req.body.operatingHours, 120);
  if (req.body.isActive !== undefined) updates.isActive = Boolean(req.body.isActive);
  if (req.body.featured !== undefined) updates.featured = Boolean(req.body.featured);
  if (req.body.coordinates && typeof req.body.coordinates === 'object') {
    const lat = Number(req.body.coordinates.lat);
    const lng = Number(req.body.coordinates.lng);
    if (Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
      updates.coordinates = {
        ...(vendor.coordinates || {}),
        lat: Number(lat.toFixed(6)),
        lng: Number(lng.toFixed(6)),
      };
    }
  }

  const updated = await db.updateVendor(vendorId, updates);
  return res.json({ message: 'Vendor record updated.', vendor: sanitizeVendorForVendor(updated) });
});

export default router;
