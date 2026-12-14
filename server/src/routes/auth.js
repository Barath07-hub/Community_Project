import express from 'express';
import { db } from '../config/db.js';
import { verifyPassword, signToken } from '../utils/crypto.js';
import { authenticate } from '../middleware/auth.js';
import { sanitizeString } from '../utils/sanitize.js';

const router = express.Router();

export function sanitizeVendorForVendor(vendor) {
  if (!vendor) return null;
  const { passwordHash, ...safe } = vendor;
  return safe;
}

// POST /api/auth/vendor/login
router.post('/vendor/login', async (req, res) => {
  try {
    const identifier = sanitizeString(req.body.identifier || req.body.email || '', 160);
    const password = String(req.body.password || '');

    if (!identifier || !password) {
      return res.status(400).json({ error: 'Email/Mobile/Vendor ID and password are required.' });
    }

    const vendor = await db.findVendorByEmailOrMobile(identifier);
    if (!vendor || !verifyPassword(password, vendor.passwordHash)) {
      return res.status(401).json({ error: 'Invalid vendor credentials. Please check your details and try again.' });
    }

    if (vendor.isActive === false) {
      return res.status(403).json({
        error: 'This vendor account has been deactivated by the Municipal Administrator. Contact support for details.',
      });
    }

    const token = signToken({
      role: 'vendor',
      id: vendor.vendorId,
      email: vendor.email,
      name: vendor.fullName,
    });

    return res.json({
      token,
      user: {
        role: 'vendor',
        id: vendor.vendorId,
        name: vendor.fullName,
        email: vendor.email,
        businessName: vendor.businessName,
      },
      vendor: sanitizeVendorForVendor(vendor),
    });
  } catch (err) {
    console.error('Vendor login error:', err);
    return res.status(500).json({ error: 'Unable to process login request.' });
  }
});

// POST /api/auth/admin/login
router.post('/admin/login', async (req, res) => {
  try {
    const email = sanitizeString(req.body.email || '', 160).toLowerCase();
    const password = String(req.body.password || '');

    if (!email || !password) {
      return res.status(400).json({ error: 'Administrator email and password are required.' });
    }

    const admin = await db.findAdminByEmail(email);
    if (!admin || !verifyPassword(password, admin.passwordHash)) {
      return res.status(401).json({ error: 'Invalid administrator credentials.' });
    }

    const token = signToken({
      role: 'admin',
      id: admin.adminId,
      email: admin.email,
      name: admin.fullName,
    });

    return res.json({
      token,
      user: {
        role: 'admin',
        id: admin.adminId,
        name: admin.fullName,
        email: admin.email,
        designation: admin.designation,
        department: admin.department,
      },
    });
  } catch (err) {
    console.error('Admin login error:', err);
    return res.status(500).json({ error: 'Unable to process administrator login.' });
  }
});

// GET /api/auth/me
router.get('/me', authenticate, async (req, res) => {
  if (req.user.role === 'vendor') {
    const vendor = await db.findVendorById(req.user.id);
    if (!vendor) return res.status(404).json({ error: 'Vendor account not found.' });
    return res.json({ user: req.user, vendor: sanitizeVendorForVendor(vendor) });
  }
  if (req.user.role === 'admin') {
    const admin = await db.findAdminByEmail(req.user.email);
    if (!admin) return res.status(404).json({ error: 'Admin account not found.' });
    const { passwordHash, ...safeAdmin } = admin;
    return res.json({ user: { role: 'admin', ...safeAdmin } });
  }
  return res.json({ user: req.user });
});

export default router;
