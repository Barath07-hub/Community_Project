import express from 'express';
import crypto from 'crypto';
import { db } from '../config/db.js';
import { hashPassword, signToken } from '../utils/crypto.js';
import {
  sanitizeString,
  validateEmail,
  validateMobile,
  validateUploadedPayload,
} from '../utils/sanitize.js';
import { requireRole } from '../middleware/auth.js';
import { sanitizeVendorForVendor } from './auth.js';

const router = express.Router();

function sanitizeCoordinates(rawCoords, fallbackSeed = 5000, city = '', locality = '') {
  const CITY_DEFAULTS = {
    bengaluru: [12.9716, 77.5946],
    bangalore: [12.9716, 77.5946],
    mysuru: [12.2958, 76.6394],
    mysore: [12.2958, 76.6394],
    mangaluru: [12.9141, 74.856],
    hubballi: [15.3647, 75.124],
    belagavi: [15.8497, 74.4977],
    tumakuru: [13.3379, 77.1173],
    shivamogga: [13.9299, 75.5681],
    chennai: [13.0827, 80.2707],
    hyderabad: [17.385, 78.4867],
    mumbai: [19.076, 72.8777],
    delhi: [28.6139, 77.209],
  };
  const LOCALITY_DEFAULTS = {
    malleshwaram: [13.0068, 77.5699],
    jayanagar: [12.9299, 77.5824],
    'k.r. market': [12.9635, 77.5759],
    indiranagar: [12.9784, 77.6408],
    basavanagudi: [12.9447, 77.5718],
    rajajinagar: [12.9982, 77.553],
    shivajinagar: [12.9857, 77.6057],
    koramangala: [12.9352, 77.6245],
    whitefield: [12.9698, 77.75],
    'hsr layout': [12.9121, 77.6446],
    devaraja: [12.3085, 76.6524],
  };

  if (rawCoords && typeof rawCoords === 'object') {
    const lat = Number(rawCoords.lat);
    const lng = Number(rawCoords.lng);
    if (Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
      return {
        lat: Number(lat.toFixed(6)),
        lng: Number(lng.toFixed(6)),
        mapX: Number.isFinite(Number(rawCoords.mapX)) ? Number(rawCoords.mapX) : 50,
        mapY: Number.isFinite(Number(rawCoords.mapY)) ? Number(rawCoords.mapY) : 50,
      };
    }
  }

  const locKey = String(locality || '').toLowerCase();
  const cityKey = String(city || '').toLowerCase();
  const matchedLoc = Object.entries(LOCALITY_DEFAULTS).find(([k]) => locKey.includes(k));
  const base = matchedLoc?.[1] || CITY_DEFAULTS[cityKey] || [12.9716, 77.5946];
  const jitterLat = ((fallbackSeed % 40) - 20) * 0.00035;
  const jitterLng = (((fallbackSeed * 7) % 40) - 20) * 0.00035;

  return {
    lat: Number((base[0] + jitterLat).toFixed(6)),
    lng: Number((base[1] + jitterLng).toFixed(6)),
    mapX: 25 + (fallbackSeed % 55),
    mapY: 25 + ((fallbackSeed * 7) % 55),
  };
}

function sanitizeVendorForPublic(v, reviewSummary = null) {
  return {
    vendorId: v.vendorId,
    fullName: v.fullName,
    mobile: v.mobile,
    businessName: v.businessName,
    category: v.category,
    address: v.address,
    city: v.city,
    locality: v.locality,
    description: v.description,
    operatingHours: v.operatingHours,
    photoUrl: v.photoUrl,
    status: v.status,
    featured: Boolean(v.featured),
    coordinates: v.coordinates,
    ratingAvg: reviewSummary?.ratingAvg ?? 0,
    reviewCount: reviewSummary?.reviewCount ?? 0,
    createdAt: v.createdAt,
  };
}

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function defaultAvatarSvg(name, category) {
  const initials = String(name || 'VC')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'VC';
  const safeInitials = escapeXml(initials);
  const safeCategory = escapeXml(category);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0F3D2E"/><stop offset="100%" stop-color="#22684F"/></linearGradient></defs>
    <rect width="640" height="420" fill="url(#g)"/>
    <circle cx="320" cy="172" r="56" fill="#FAF8F2"/>
    <text x="320" y="190" text-anchor="middle" font-family="Arial, sans-serif" font-size="38" font-weight="700" fill="#0F3D2E">${safeInitials}</text>
    <rect x="170" y="254" width="300" height="36" rx="18" fill="rgba(255,255,255,0.92)"/>
    <text x="320" y="278" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" font-weight="700" fill="#0F3D2E">${safeCategory}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// GET /api/vendors/stats/public - real stats from store
router.get('/stats/public', async (req, res) => {
  try {
    const vendors = await db.getAllVendors();
    const approved = vendors.filter((v) => v.status === 'Approved' && v.isActive !== false);
    const categories = new Set(vendors.map((v) => v.category).filter(Boolean));
    const localities = new Set(approved.map((v) => `${v.locality}, ${v.city}`));

    const categoryCounts = {};
    for (const v of approved) {
      categoryCounts[v.category] = (categoryCounts[v.category] || 0) + 1;
    }

    res.json({
      totalRegistered: vendors.length,
      approvedVendors: approved.length,
      pendingApplications: vendors.filter((v) => v.status === 'Pending').length,
      availableCategories: categories.size,
      activeZones: localities.size,
      categoryCounts,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load portal statistics.' });
  }
});

// GET /api/vendors - Public directory (ONLY Approved, Active, Visible vendors)
router.get('/', async (req, res) => {
  try {
    const search = sanitizeString(req.query.search || '', 100).toLowerCase();
    const category = sanitizeString(req.query.category || '', 100);
    const location = sanitizeString(req.query.location || '', 100).toLowerCase();
    const featuredOnly = req.query.featured === 'true';

    const all = await db.getAllVendors();
    const allReviews = await db.getAllReviews();
    const reviewStats = {};
    for (const r of allReviews) {
      if (!reviewStats[r.vendorId]) reviewStats[r.vendorId] = { sum: 0, count: 0 };
      reviewStats[r.vendorId].sum += Number(r.rating) || 0;
      reviewStats[r.vendorId].count += 1;
    }

    let results = all.filter(
      (v) => v.status === 'Approved' && v.isActive !== false && v.isVisible !== false
    );

    if (featuredOnly) {
      results = results.filter((v) => v.featured);
    }
    if (category && category !== 'All') {
      results = results.filter((v) => v.category.toLowerCase() === category.toLowerCase());
    }
    if (location && location !== 'all') {
      results = results.filter(
        (v) =>
          v.city.toLowerCase().includes(location) ||
          v.locality.toLowerCase().includes(location) ||
          `${v.locality}, ${v.city}`.toLowerCase().includes(location)
      );
    }
    if (search) {
      results = results.filter(
        (v) =>
          v.fullName.toLowerCase().includes(search) ||
          v.businessName.toLowerCase().includes(search) ||
          v.description.toLowerCase().includes(search) ||
          v.locality.toLowerCase().includes(search) ||
          v.category.toLowerCase().includes(search)
      );
    }

    res.json({
      vendors: results.map((v) => {
        const st = reviewStats[v.vendorId];
        const summary = st
          ? { ratingAvg: Number((st.sum / st.count).toFixed(1)), reviewCount: st.count }
          : { ratingAvg: 0, reviewCount: 0 };
        return sanitizeVendorForPublic(v, summary);
      }),
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load public vendor directory.' });
  }
});

// GET /api/vendors/me - Authenticated Vendor's own full profile
router.get('/me', requireRole('vendor'), async (req, res) => {
  const vendor = await db.findVendorById(req.user.id);
  if (!vendor) return res.status(404).json({ error: 'Vendor profile not found.' });
  return res.json({ vendor: sanitizeVendorForVendor(vendor) });
});

// PUT /api/vendors/me - Edit Vendor Profile
router.put('/me', requireRole('vendor'), async (req, res) => {
  try {
    const vendor = await db.findVendorById(req.user.id);
    if (!vendor) return res.status(404).json({ error: 'Vendor profile not found.' });

    const updates = {};
    const fields = [
      ['fullName', 100],
      ['businessName', 120],
      ['category', 80],
      ['address', 240],
      ['city', 80],
      ['locality', 80],
      ['description', 600],
      ['operatingHours', 120],
    ];
    for (const [key, maxLen] of fields) {
      if (req.body[key] !== undefined) {
        const val = sanitizeString(req.body[key], maxLen);
        if (!val) return res.status(400).json({ error: `${key} cannot be empty.` });
        updates[key] = val;
      }
    }

    if (req.body.mobile !== undefined) {
      const validMob = validateMobile(req.body.mobile);
      if (!validMob) return res.status(400).json({ error: 'Enter a valid 10-digit mobile number.' });
      updates.mobile = validMob;
    }

    if (req.body.photoUrl && req.body.photoUrl !== vendor.photoUrl) {
      const photoCheck = validateUploadedPayload(req.body.photoUrl, { allowPdf: false });
      if (!photoCheck.valid) return res.status(400).json({ error: photoCheck.error });
      updates.photoUrl = photoCheck.value;
    }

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

    const updated = await db.updateVendor(vendor.vendorId, updates);
    return res.json({ message: 'Profile updated successfully.', vendor: sanitizeVendorForVendor(updated) });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to update profile.' });
  }
});

// POST /api/vendors/me/documents - Upload or update supporting documents
router.post('/me/documents', requireRole('vendor'), async (req, res) => {
  try {
    const vendor = await db.findVendorById(req.user.id);
    if (!vendor) return res.status(404).json({ error: 'Vendor profile not found.' });

    const docName = sanitizeString(req.body.name || 'Supporting_Document', 120);
    const docType = sanitizeString(req.body.type || 'Identity / Locality Proof', 80);
    const check = validateUploadedPayload(req.body.dataUrl, { allowPdf: true });
    if (!check.valid) return res.status(400).json({ error: check.error });

    const newDoc = {
      name: docName,
      type: docType,
      dataUrl: check.value,
      uploadedAt: new Date().toISOString(),
      verified: false,
    };

    const nextDocs = [...(vendor.documents || []), newDoc];
    const updates = { documents: nextDocs };
    // If previously rejected, allow re-review by resetting to Pending when vendor updates docs if requested
    if (req.body.resubmitForReview && vendor.status === 'Rejected') {
      updates.status = 'Pending';
      updates.rejectionReason = '';
      updates.missingDocumentNote = '';
    }

    const updated = await db.updateVendor(vendor.vendorId, updates);
    await db.createNotification({
      notificationId: `NOTIF-${Date.now()}`,
      recipientRole: 'vendor',
      recipientId: vendor.vendorId,
      type: 'registration_success',
      title: updates.status === 'Pending' ? 'Application Resubmitted' : 'Document Uploaded',
      message:
        updates.status === 'Pending'
          ? `Document "${docName}" uploaded and application ${vendor.vendorId} resubmitted for municipal review.`
          : `Supporting document "${docName}" was added to your registry file.`,
    });

    return res.json({ message: 'Document uploaded successfully.', vendor: sanitizeVendorForVendor(updated) });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to upload document.' });
  }
});

// PATCH /api/vendors/me/visibility - Manage business visibility in public directory
router.patch('/me/visibility', requireRole('vendor'), async (req, res) => {
  const vendor = await db.findVendorById(req.user.id);
  if (!vendor) return res.status(404).json({ error: 'Vendor not found.' });
  const isVisible = Boolean(req.body.isVisible);
  const updated = await db.updateVendor(vendor.vendorId, { isVisible });
  return res.json({
    message: isVisible
      ? 'Your business is now visible in the public directory (once Approved).'
      : 'Your business is now hidden from the public directory.',
    vendor: sanitizeVendorForVendor(updated),
  });
});

// POST /api/vendors/register - New Vendor Registration
router.post('/register', async (req, res) => {
  try {
    const fullName = sanitizeString(req.body.fullName, 100);
    const mobile = validateMobile(req.body.mobile);
    const email = validateEmail(req.body.email);
    const password = String(req.body.password || '');
    const businessName = sanitizeString(req.body.businessName, 120);
    const category = sanitizeString(req.body.category, 80);
    const address = sanitizeString(req.body.address, 240);
    const city = sanitizeString(req.body.city, 80);
    const locality = sanitizeString(req.body.locality, 80);
    const description = sanitizeString(req.body.description, 600);
    const operatingHours = sanitizeString(req.body.operatingHours, 120);

    if (
      !fullName ||
      !businessName ||
      !category ||
      !address ||
      !city ||
      !locality ||
      !description ||
      !operatingHours
    ) {
      return res.status(400).json({ error: 'Please complete all required business and personal fields.' });
    }
    if (!mobile) {
      return res.status(400).json({ error: 'Please enter a valid 10-digit Indian mobile number.' });
    }
    if (!email) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    const existing =
      (await db.findVendorByEmailOrMobile(email)) || (await db.findVendorByEmailOrMobile(mobile));
    if (existing) {
      return res.status(409).json({
        error: 'A vendor is already registered with this email address or mobile number.',
      });
    }

    // Validate vendor photograph (optional upload falls back to generated verified card avatar, or validate if provided)
    let photoUrl = defaultAvatarSvg(fullName, category);
    if (req.body.photoUrl) {
      const photoCheck = validateUploadedPayload(req.body.photoUrl, { allowPdf: false });
      if (!photoCheck.valid) {
        return res.status(400).json({ error: `Vendor photograph error: ${photoCheck.error}` });
      }
      photoUrl = photoCheck.value;
    }

    // Validate Identity/Supporting Document (required for municipal registry)
    const documents = [];
    if (req.body.documentDataUrl) {
      const docCheck = validateUploadedPayload(req.body.documentDataUrl, { allowPdf: true });
      if (!docCheck.valid) {
        return res.status(400).json({ error: `Supporting document error: ${docCheck.error}` });
      }
      documents.push({
        name: sanitizeString(req.body.documentName || 'Identity_Document', 120),
        type: sanitizeString(req.body.documentType || 'Identity / Supporting Proof', 80),
        dataUrl: docCheck.value,
        uploadedAt: new Date().toISOString(),
        verified: false,
      });
    } else {
      return res.status(400).json({
        error: 'Please upload an Identity or Supporting Document to submit your municipal registration.',
      });
    }

    // Generate unique Vendor ID
    const cityCode = city.slice(0, 3).toUpperCase().replace(/[^A-Z]/g, 'V') || 'VND';
    const randSuffix = crypto.randomInt(2000, 9999);
    const vendorId = `VC-${cityCode}-2026-${randSuffix}`;

    const coordinates = sanitizeCoordinates(req.body.coordinates, randSuffix, city, locality);

    const newVendor = await db.createVendor({
      vendorId,
      fullName,
      mobile,
      email,
      passwordHash: hashPassword(password),
      businessName,
      category,
      address,
      city,
      locality,
      description,
      operatingHours,
      photoUrl,
      documents,
      status: 'Pending',
      rejectionReason: '',
      missingDocumentNote: '',
      isVisible: true,
      isActive: true,
      featured: false,
      coordinates,
      reviewedBy: '',
      reviewedAt: null,
    });

    await db.createNotification({
      notificationId: `NOTIF-${Date.now()}`,
      recipientRole: 'vendor',
      recipientId: vendorId,
      type: 'registration_success',
      title: 'Registration Application Submitted',
      message: `Your application (${vendorId}) for "${businessName}" has been received and is currently Pending municipal verification.`,
    });

    const token = signToken({
      role: 'vendor',
      id: newVendor.vendorId,
      email: newVendor.email,
      name: newVendor.fullName,
    });

    return res.status(201).json({
      message: 'Vendor registration submitted successfully!',
      vendorId,
      token,
      user: {
        role: 'vendor',
        id: newVendor.vendorId,
        name: newVendor.fullName,
        email: newVendor.email,
        businessName: newVendor.businessName,
      },
      vendor: sanitizeVendorForVendor(newVendor),
    });
  } catch (err) {
    console.error('Register vendor error:', err);
    return res.status(500).json({ error: 'Unable to complete registration. Please try again.' });
  }
});

// GET /api/vendors/:vendorId/reviews - Public reviews for an approved vendor
router.get('/:vendorId/reviews', async (req, res) => {
  const vendorId = sanitizeString(req.params.vendorId, 40);
  const vendor = await db.findVendorById(vendorId);
  if (!vendor || vendor.status !== 'Approved' || vendor.isActive === false || vendor.isVisible === false) {
    return res.status(404).json({ error: 'Vendor profile not found or not publicly listed.' });
  }
  const reviews = await db.getReviewsByVendor(vendorId);
  const count = reviews.length;
  const ratingAvg = count
    ? Number((reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / count).toFixed(1))
    : 0;
  return res.json({ reviews, ratingAvg, reviewCount: count });
});

// POST /api/vendors/:vendorId/reviews - Submit a community review for an approved vendor
router.post('/:vendorId/reviews', async (req, res) => {
  try {
    const vendorId = sanitizeString(req.params.vendorId, 40);
    const vendor = await db.findVendorById(vendorId);
    if (!vendor || vendor.status !== 'Approved' || vendor.isActive === false || vendor.isVisible === false) {
      return res.status(404).json({ error: 'Vendor profile not found or not publicly listed.' });
    }

    const reviewerName = sanitizeString(req.body.reviewerName || '', 80);
    const comment = sanitizeString(req.body.comment || '', 500);
    const rating = Number(req.body.rating);

    if (!reviewerName) {
      return res.status(400).json({ error: 'Please enter your name.' });
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5 stars.' });
    }

    const created = await db.createReview({
      reviewId: `REV-${Date.now()}-${crypto.randomInt(10, 99)}`,
      vendorId,
      reviewerName,
      rating,
      comment,
    });

    await db.createNotification({
      notificationId: `NOTIF-${Date.now()}`,
      recipientRole: 'vendor',
      recipientId: vendorId,
      type: 'support_update',
      title: `New ${rating}★ Customer Review`,
      message: `${reviewerName} rated "${vendor.businessName}" ${rating}/5${comment ? `: "${comment.slice(0, 120)}"` : '.'}`,
    });

    const reviews = await db.getReviewsByVendor(vendorId);
    const count = reviews.length;
    const ratingAvg = Number(
      (reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / count).toFixed(1)
    );

    return res.status(201).json({
      message: 'Thank you for your feedback!',
      review: created,
      reviews,
      ratingAvg,
      reviewCount: count,
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to submit review.' });
  }
});

// GET /api/vendors/:vendorId - Public vendor profile (ONLY Approved, Active, Visible)
router.get('/:vendorId', async (req, res) => {
  const vendor = await db.findVendorById(sanitizeString(req.params.vendorId, 40));
  if (!vendor || vendor.status !== 'Approved' || vendor.isActive === false || vendor.isVisible === false) {
    return res.status(404).json({ error: 'Vendor profile not found or not publicly listed.' });
  }
  const reviews = await db.getReviewsByVendor(vendor.vendorId);
  const count = reviews.length;
  const ratingAvg = count
    ? Number((reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / count).toFixed(1))
    : 0;
  return res.json({
    vendor: sanitizeVendorForPublic(vendor, { ratingAvg, reviewCount: count }),
    reviews,
  });
});

export default router;
