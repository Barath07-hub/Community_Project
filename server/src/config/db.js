import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import { createClient } from '@supabase/supabase-js';
import { createSeedData } from '../data/seed.js';
import { VendorModel } from '../models/Vendor.js';
import {
  AdminModel,
  AnnouncementModel,
  NotificationModel,
  ReviewModel,
  SupportTicketModel,
} from '../models/PortalModels.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STORE_PATH = path.join(__dirname, '../data/store.json');

let mode = 'json'; // 'supabase' | 'mongodb' | 'json'
let memoryStore = null;
let supabase = null;

const DEMO_PHOTO_MAP = {
  'VC-BLR-2026-1001': '/images/vendors/fresh-greens.jpg',
  'VC-BLR-2026-1002': '/images/vendors/filter-kaapi.jpg',
  'VC-BLR-2026-1003': '/images/vendors/jasmine-garlands.jpg',
  'VC-BLR-2026-1004': '/images/vendors/cobbler-repair.jpg',
  'VC-BLR-2026-1005': '/images/vendors/fruit-corner.jpg',
  'VC-MYS-2026-1006': '/images/vendors/terracotta-crafts.jpg',
  'VC-BLR-2026-1007': '/images/vendors/mirchi-bajji.jpg',
  'VC-BLR-2026-1008': '/images/vendors/mobile-care.jpg',
  'VC-BLR-2026-1009': '/images/vendors/bakery-snacks.jpg',
  'VC-BLR-2026-1010': '/images/vendors/fruit-corner.jpg',
  'VC-BLR-2026-1011': '/images/vendors/mobile-care.jpg',
  'VC-BLR-2026-1012': '/images/vendors/books-stationery.jpg',
  'VC-BLR-2026-1013': '/images/vendors/filter-kaapi.jpg',
  'VC-BLR-2026-1014': '/images/vendors/fresh-greens.jpg',
  'VC-BLR-2026-1015': '/images/vendors/jasmine-garlands.jpg',
  'VC-BLR-2026-1016': '/images/vendors/cobbler-repair.jpg',
};

function normalizeVendorPhoto(vendorId, photoUrl) {
  if (DEMO_PHOTO_MAP[vendorId] && (!photoUrl || photoUrl.startsWith('data:image/svg+xml'))) {
    return DEMO_PHOTO_MAP[vendorId];
  }
  return photoUrl || '';
}

function loadJsonStore() {
  if (memoryStore) return memoryStore;
  if (fs.existsSync(STORE_PATH)) {
    try {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      memoryStore = JSON.parse(raw);
      const seed = createSeedData();
      let migrated = false;
      if (Array.isArray(memoryStore.vendors)) {
        memoryStore.vendors = memoryStore.vendors.map((v) => {
          const nextPhoto = normalizeVendorPhoto(v.vendorId, v.photoUrl);
          if (nextPhoto !== v.photoUrl) {
            migrated = true;
            return { ...v, photoUrl: nextPhoto };
          }
          return v;
        });
        const existingIds = new Set(memoryStore.vendors.map((v) => v.vendorId));
        for (const sv of seed.vendors) {
          if (!existingIds.has(sv.vendorId)) {
            memoryStore.vendors.push(sv);
            migrated = true;
          }
        }
      }
      if (!Array.isArray(memoryStore.reviews)) {
        memoryStore.reviews = seed.reviews || [];
        migrated = true;
      } else {
        const existingRevIds = new Set(memoryStore.reviews.map((r) => r.reviewId));
        for (const sr of seed.reviews || []) {
          if (!existingRevIds.has(sr.reviewId)) {
            memoryStore.reviews.push(sr);
            migrated = true;
          }
        }
      }
      if (migrated) saveJsonStore();
      return memoryStore;
    } catch {
      // Fall back to fresh seed if corrupted
    }
  }
  memoryStore = createSeedData();
  saveJsonStore();
  return memoryStore;
}

function saveJsonStore() {
  if (!memoryStore) return;
  try {
    const dir = path.dirname(STORE_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(STORE_PATH, JSON.stringify(memoryStore, null, 2), 'utf8');
  } catch (err) {
    // Vercel serverless bundles are read-only; keep in-memory store active and warn
    console.warn('[DB] Unable to persist store.json to disk (configure SUPABASE_URL or MONGODB_URI for cloud persistence):', err.message);
  }
}

// --- Supabase Row Mappers ---
function fromVendorRow(r) {
  if (!r) return null;
  return {
    vendorId: r.vendor_id,
    fullName: r.full_name,
    mobile: r.mobile,
    email: r.email,
    passwordHash: r.password_hash,
    businessName: r.business_name,
    category: r.category,
    address: r.address,
    city: r.city,
    locality: r.locality,
    description: r.description,
    operatingHours: r.operating_hours,
    photoUrl: normalizeVendorPhoto(r.vendor_id, r.photo_url),
    documents: Array.isArray(r.documents) ? r.documents : [],
    status: r.status,
    rejectionReason: r.rejection_reason || '',
    missingDocumentNote: r.missing_document_note || '',
    isVisible: r.is_visible !== false,
    isActive: r.is_active !== false,
    featured: Boolean(r.featured),
    coordinates: r.coordinates || {
      lat: r.lat ?? 12.9716,
      lng: r.lng ?? 77.5946,
      mapX: 50,
      mapY: 50,
    },
    reviewedBy: r.reviewed_by || '',
    reviewedAt: r.reviewed_at || null,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

function toVendorRow(v) {
  const row = {};
  if (v.vendorId !== undefined) row.vendor_id = v.vendorId;
  if (v.fullName !== undefined) row.full_name = v.fullName;
  if (v.mobile !== undefined) row.mobile = v.mobile;
  if (v.email !== undefined) row.email = v.email.toLowerCase();
  if (v.passwordHash !== undefined) row.password_hash = v.passwordHash;
  if (v.businessName !== undefined) row.business_name = v.businessName;
  if (v.category !== undefined) row.category = v.category;
  if (v.address !== undefined) row.address = v.address;
  if (v.city !== undefined) row.city = v.city;
  if (v.locality !== undefined) row.locality = v.locality;
  if (v.description !== undefined) row.description = v.description;
  if (v.operatingHours !== undefined) row.operating_hours = v.operatingHours;
  if (v.photoUrl !== undefined) row.photo_url = v.photoUrl;
  if (v.documents !== undefined) row.documents = v.documents;
  if (v.status !== undefined) row.status = v.status;
  if (v.rejectionReason !== undefined) row.rejection_reason = v.rejectionReason;
  if (v.missingDocumentNote !== undefined) row.missing_document_note = v.missingDocumentNote;
  if (v.isVisible !== undefined) row.is_visible = Boolean(v.isVisible);
  if (v.isActive !== undefined) row.is_active = Boolean(v.isActive);
  if (v.featured !== undefined) row.featured = Boolean(v.featured);
  if (v.coordinates !== undefined) {
    row.coordinates = v.coordinates;
    if (typeof v.coordinates?.lat === 'number') row.lat = v.coordinates.lat;
    if (typeof v.coordinates?.lng === 'number') row.lng = v.coordinates.lng;
  }
  if (v.reviewedBy !== undefined) row.reviewed_by = v.reviewedBy;
  if (v.reviewedAt !== undefined) row.reviewed_at = v.reviewedAt;
  if (v.createdAt !== undefined) row.created_at = v.createdAt;
  row.updated_at = v.updatedAt || new Date().toISOString();
  return row;
}

function fromAdminRow(r) {
  if (!r) return null;
  return {
    adminId: r.admin_id,
    fullName: r.full_name,
    email: r.email,
    designation: r.designation,
    department: r.department,
    passwordHash: r.password_hash,
    createdAt: r.created_at,
  };
}

function toAdminRow(a) {
  return {
    admin_id: a.adminId,
    full_name: a.fullName,
    email: a.email.toLowerCase(),
    designation: a.designation,
    department: a.department,
    password_hash: a.passwordHash,
  };
}

function fromAnnouncementRow(r) {
  if (!r) return null;
  return {
    announcementId: r.announcement_id,
    title: r.title,
    titleKn: r.title_kn || '',
    category: r.category,
    content: r.content,
    contentKn: r.content_kn || '',
    priority: r.priority,
    publishedBy: r.published_by,
    isActive: r.is_active !== false,
    createdAt: r.created_at,
  };
}

function toAnnouncementRow(a) {
  return {
    announcement_id: a.announcementId,
    title: a.title,
    title_kn: a.titleKn || '',
    category: a.category,
    content: a.content,
    content_kn: a.contentKn || '',
    priority: a.priority || 'Normal',
    published_by: a.publishedBy || 'Municipal Urban Vending Cell',
    is_active: a.isActive !== false,
    ...(a.createdAt ? { created_at: a.createdAt } : {}),
  };
}

function fromTicketRow(r) {
  if (!r) return null;
  return {
    ticketId: r.ticket_id,
    vendorId: r.vendor_id || null,
    requesterName: r.requester_name,
    requesterContact: r.requester_contact,
    category: r.category,
    subject: r.subject,
    message: r.message,
    status: r.status,
    adminResponse: r.admin_response || '',
    respondedBy: r.responded_by || '',
    respondedAt: r.responded_at || null,
    createdAt: r.created_at,
  };
}

function toTicketRow(t) {
  const row = {};
  if (t.ticketId !== undefined) row.ticket_id = t.ticketId;
  if (t.vendorId !== undefined) row.vendor_id = t.vendorId;
  if (t.requesterName !== undefined) row.requester_name = t.requesterName;
  if (t.requesterContact !== undefined) row.requester_contact = t.requesterContact;
  if (t.category !== undefined) row.category = t.category;
  if (t.subject !== undefined) row.subject = t.subject;
  if (t.message !== undefined) row.message = t.message;
  if (t.status !== undefined) row.status = t.status;
  if (t.adminResponse !== undefined) row.admin_response = t.adminResponse;
  if (t.respondedBy !== undefined) row.responded_by = t.respondedBy;
  if (t.respondedAt !== undefined) row.responded_at = t.respondedAt;
  if (t.createdAt !== undefined) row.created_at = t.createdAt;
  return row;
}

function fromNotificationRow(r) {
  if (!r) return null;
  return {
    notificationId: r.notification_id,
    recipientRole: r.recipient_role,
    recipientId: r.recipient_id,
    type: r.type,
    title: r.title,
    message: r.message,
    isRead: Boolean(r.is_read),
    createdAt: r.created_at,
  };
}

function toNotificationRow(n) {
  return {
    notification_id: n.notificationId,
    recipient_role: n.recipientRole,
    recipient_id: n.recipientId,
    type: n.type,
    title: n.title,
    message: n.message,
    is_read: Boolean(n.isRead),
    ...(n.createdAt ? { created_at: n.createdAt } : {}),
  };
}

function fromReviewRow(r) {
  if (!r) return null;
  return {
    reviewId: r.review_id,
    vendorId: r.vendor_id,
    reviewerName: r.reviewer_name,
    rating: r.rating,
    comment: r.comment || '',
    createdAt: r.created_at,
  };
}

function toReviewRow(rev) {
  return {
    review_id: rev.reviewId,
    vendor_id: rev.vendorId,
    reviewer_name: rev.reviewerName,
    rating: Number(rev.rating),
    comment: rev.comment || '',
    ...(rev.createdAt ? { created_at: rev.createdAt } : {}),
  };
}

function assertSupabaseOk(error, context) {
  if (error) {
    throw new Error(`[Supabase ${context}] ${error.message}`);
  }
}

async function seedSupabaseIfEmpty() {
  const seed = createSeedData();
  const { data: existingRows, error } = await supabase.from('vendors').select('vendor_id');
  assertSupabaseOk(error, 'check vendors count');

  if (!existingRows || existingRows.length === 0) {
    const { error: vErr } = await supabase.from('vendors').insert(seed.vendors.map(toVendorRow));
    assertSupabaseOk(vErr, 'seed vendors');
    const { error: aErr } = await supabase.from('admins').insert(seed.admins.map(toAdminRow));
    assertSupabaseOk(aErr, 'seed admins');
    const { error: annErr } = await supabase
      .from('announcements')
      .insert(seed.announcements.map(toAnnouncementRow));
    assertSupabaseOk(annErr, 'seed announcements');
    const { error: supErr } = await supabase
      .from('support_tickets')
      .insert(seed.supportTickets.map(toTicketRow));
    assertSupabaseOk(supErr, 'seed support_tickets');
    const { error: nErr } = await supabase
      .from('notifications')
      .insert(seed.notifications.map(toNotificationRow));
    assertSupabaseOk(nErr, 'seed notifications');
    if (seed.reviews?.length) {
      const { error: rErr } = await supabase.from('reviews').insert(seed.reviews.map(toReviewRow));
      assertSupabaseOk(rErr, 'seed reviews');
    }
    console.log('[DB] Seeded initial Supabase PostgreSQL tables.');
    return;
  }

  // Sync any newly added demo vendors/reviews without overwriting existing rows
  const existingIds = new Set(existingRows.map((r) => r.vendor_id));
  const missingVendors = seed.vendors.filter((v) => !existingIds.has(v.vendorId));
  if (missingVendors.length > 0) {
    const { error: mvErr } = await supabase
      .from('vendors')
      .upsert(missingVendors.map(toVendorRow), { onConflict: 'vendor_id', ignoreDuplicates: true });
    assertSupabaseOk(mvErr, 'sync missing vendors');

    const newVendorIds = new Set(missingVendors.map((v) => v.vendorId));
    const missingReviews = (seed.reviews || []).filter((r) => newVendorIds.has(r.vendorId));
    if (missingReviews.length > 0) {
      await supabase
        .from('reviews')
        .upsert(missingReviews.map(toReviewRow), { onConflict: 'review_id', ignoreDuplicates: true });
    }
    console.log(`[DB] Synced ${missingVendors.length} new nearby seed vendors into Supabase.`);
  }
}

export async function initDatabase() {
  const rawSbUrl = process.env.SUPABASE_URL?.trim();
  const sbKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (rawSbUrl && sbKey) {
    try {
      const sbUrl = new URL(rawSbUrl).origin;
      supabase = createClient(sbUrl, sbKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      await seedSupabaseIfEmpty();
      mode = 'supabase';
      console.log('[DB] Connected to Supabase PostgreSQL successfully.');
      return mode;
    } catch (err) {
      console.warn(
        '[DB] Supabase connection/schema check failed (ensure supabase/schema.sql has been run), falling back:',
        err.message
      );
      supabase = null;
    }
  }

  const uri = process.env.MONGODB_URI;
  if (uri && uri.trim()) {
    try {
      await mongoose.connect(uri.trim(), { serverSelectionTimeoutMS: 5000 });
      mode = 'mongodb';
      console.log('[DB] Connected to MongoDB successfully.');
      const vendorCount = await VendorModel.countDocuments();
      if (vendorCount === 0) {
        const seed = createSeedData();
        await VendorModel.insertMany(seed.vendors);
        await AdminModel.insertMany(seed.admins);
        await AnnouncementModel.insertMany(seed.announcements);
        await SupportTicketModel.insertMany(seed.supportTickets);
        await NotificationModel.insertMany(seed.notifications);
        if (seed.reviews?.length) await ReviewModel.insertMany(seed.reviews);
        console.log('[DB] Seeded initial MongoDB collections.');
      }
      return mode;
    } catch (err) {
      console.warn('[DB] MongoDB connection failed, falling back to persistent JSON store:', err.message);
    }
  }

  mode = 'json';
  loadJsonStore();
  console.log('[DB] Using persistent JSON file store at server/src/data/store.json.');
  return mode;
}

export function getDbMode() {
  return mode;
}

// Unified Data Access Helpers
export const db = {
  // Vendors
  async getAllVendors() {
    if (mode === 'supabase') {
      const { data, error } = await supabase
        .from('vendors')
        .select('*')
        .order('created_at', { ascending: false });
      assertSupabaseOk(error, 'getAllVendors');
      return (data || []).map(fromVendorRow);
    }
    if (mode === 'mongodb') {
      return VendorModel.find({}).sort({ createdAt: -1 }).lean();
    }
    const store = loadJsonStore();
    return [...store.vendors].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async findVendorById(vendorId) {
    if (mode === 'supabase') {
      const { data, error } = await supabase
        .from('vendors')
        .select('*')
        .eq('vendor_id', vendorId)
        .maybeSingle();
      assertSupabaseOk(error, 'findVendorById');
      return fromVendorRow(data);
    }
    if (mode === 'mongodb') {
      return VendorModel.findOne({ vendorId }).lean();
    }
    return loadJsonStore().vendors.find((v) => v.vendorId === vendorId) || null;
  },

  async findVendorByEmailOrMobile(identifier) {
    const raw = String(identifier || '').trim();
    const clean = raw.toLowerCase();
    const upper = raw.toUpperCase();
    if (mode === 'supabase') {
      const safe = (s) => s.replace(/[,()]/g, '');
      const { data, error } = await supabase
        .from('vendors')
        .select('*')
        .or(`email.eq.${safe(clean)},mobile.eq.${safe(clean)},vendor_id.eq.${safe(upper)}`)
        .limit(1)
        .maybeSingle();
      assertSupabaseOk(error, 'findVendorByEmailOrMobile');
      return fromVendorRow(data);
    }
    if (mode === 'mongodb') {
      return VendorModel.findOne({
        $or: [{ email: clean }, { mobile: clean }, { vendorId: upper }],
      }).lean();
    }
    return (
      loadJsonStore().vendors.find(
        (v) =>
          v.email.toLowerCase() === clean ||
          v.mobile === clean ||
          v.vendorId.toUpperCase() === upper
      ) || null
    );
  },

  async createVendor(vendorObj) {
    if (mode === 'supabase') {
      const payload = toVendorRow({
        ...vendorObj,
        createdAt: vendorObj.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      const { data, error } = await supabase.from('vendors').insert(payload).select('*').single();
      assertSupabaseOk(error, 'createVendor');
      return fromVendorRow(data);
    }
    if (mode === 'mongodb') {
      const created = await VendorModel.create(vendorObj);
      return created.toObject();
    }
    const store = loadJsonStore();
    const record = {
      ...vendorObj,
      createdAt: vendorObj.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    store.vendors.unshift(record);
    saveJsonStore();
    return record;
  },

  async updateVendor(vendorId, updates) {
    if (mode === 'supabase') {
      const payload = toVendorRow({ ...updates, updatedAt: new Date().toISOString() });
      const { data, error } = await supabase
        .from('vendors')
        .update(payload)
        .eq('vendor_id', vendorId)
        .select('*')
        .maybeSingle();
      assertSupabaseOk(error, 'updateVendor');
      return fromVendorRow(data);
    }
    if (mode === 'mongodb') {
      return VendorModel.findOneAndUpdate(
        { vendorId },
        { $set: { ...updates, updatedAt: new Date() } },
        { new: true }
      ).lean();
    }
    const store = loadJsonStore();
    const idx = store.vendors.findIndex((v) => v.vendorId === vendorId);
    if (idx === -1) return null;
    store.vendors[idx] = {
      ...store.vendors[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    saveJsonStore();
    return store.vendors[idx];
  },

  // Admins
  async findAdminByEmail(email) {
    const clean = String(email || '').trim().toLowerCase();
    if (mode === 'supabase') {
      const { data, error } = await supabase
        .from('admins')
        .select('*')
        .eq('email', clean)
        .maybeSingle();
      assertSupabaseOk(error, 'findAdminByEmail');
      return fromAdminRow(data);
    }
    if (mode === 'mongodb') {
      return AdminModel.findOne({ email: clean }).lean();
    }
    return loadJsonStore().admins.find((a) => a.email.toLowerCase() === clean) || null;
  },

  // Announcements
  async getAnnouncements(onlyActive = false) {
    if (mode === 'supabase') {
      let q = supabase.from('announcements').select('*').order('created_at', { ascending: false });
      if (onlyActive) q = q.eq('is_active', true);
      const { data, error } = await q;
      assertSupabaseOk(error, 'getAnnouncements');
      return (data || []).map(fromAnnouncementRow);
    }
    if (mode === 'mongodb') {
      const q = onlyActive ? { isActive: true } : {};
      return AnnouncementModel.find(q).sort({ createdAt: -1 }).lean();
    }
    const list = loadJsonStore().announcements;
    const filtered = onlyActive ? list.filter((a) => a.isActive) : list;
    return [...filtered].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async createAnnouncement(ann) {
    if (mode === 'supabase') {
      const { data, error } = await supabase
        .from('announcements')
        .insert(toAnnouncementRow({ ...ann, createdAt: new Date().toISOString() }))
        .select('*')
        .single();
      assertSupabaseOk(error, 'createAnnouncement');
      return fromAnnouncementRow(data);
    }
    if (mode === 'mongodb') {
      const created = await AnnouncementModel.create(ann);
      return created.toObject();
    }
    const store = loadJsonStore();
    const record = { ...ann, createdAt: new Date().toISOString() };
    store.announcements.unshift(record);
    saveJsonStore();
    return record;
  },

  async deleteAnnouncement(announcementId) {
    if (mode === 'supabase') {
      const { error } = await supabase
        .from('announcements')
        .delete()
        .eq('announcement_id', announcementId);
      assertSupabaseOk(error, 'deleteAnnouncement');
      return true;
    }
    if (mode === 'mongodb') {
      await AnnouncementModel.deleteOne({ announcementId });
      return true;
    }
    const store = loadJsonStore();
    store.announcements = store.announcements.filter((a) => a.announcementId !== announcementId);
    saveJsonStore();
    return true;
  },

  // Support Tickets
  async getSupportTickets(filter = {}) {
    if (mode === 'supabase') {
      let q = supabase.from('support_tickets').select('*').order('created_at', { ascending: false });
      if (filter.vendorId) q = q.eq('vendor_id', filter.vendorId);
      if (filter.ticketId) q = q.eq('ticket_id', filter.ticketId);
      const { data, error } = await q;
      assertSupabaseOk(error, 'getSupportTickets');
      return (data || []).map(fromTicketRow);
    }
    if (mode === 'mongodb') {
      return SupportTicketModel.find(filter).sort({ createdAt: -1 }).lean();
    }
    let list = [...loadJsonStore().supportTickets];
    if (filter.vendorId) list = list.filter((t) => t.vendorId === filter.vendorId);
    if (filter.ticketId) list = list.filter((t) => t.ticketId === filter.ticketId);
    return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async createSupportTicket(ticket) {
    if (mode === 'supabase') {
      const { data, error } = await supabase
        .from('support_tickets')
        .insert(toTicketRow({ ...ticket, createdAt: new Date().toISOString() }))
        .select('*')
        .single();
      assertSupabaseOk(error, 'createSupportTicket');
      return fromTicketRow(data);
    }
    if (mode === 'mongodb') {
      const created = await SupportTicketModel.create(ticket);
      return created.toObject();
    }
    const store = loadJsonStore();
    const record = { ...ticket, createdAt: new Date().toISOString() };
    store.supportTickets.unshift(record);
    saveJsonStore();
    return record;
  },

  async updateSupportTicket(ticketId, updates) {
    if (mode === 'supabase') {
      const { data, error } = await supabase
        .from('support_tickets')
        .update(toTicketRow(updates))
        .eq('ticket_id', ticketId)
        .select('*')
        .maybeSingle();
      assertSupabaseOk(error, 'updateSupportTicket');
      return fromTicketRow(data);
    }
    if (mode === 'mongodb') {
      return SupportTicketModel.findOneAndUpdate({ ticketId }, { $set: updates }, { new: true }).lean();
    }
    const store = loadJsonStore();
    const idx = store.supportTickets.findIndex((t) => t.ticketId === ticketId);
    if (idx === -1) return null;
    store.supportTickets[idx] = { ...store.supportTickets[idx], ...updates };
    saveJsonStore();
    return store.supportTickets[idx];
  },

  // Notifications
  async getNotifications(recipientRole, recipientId) {
    if (mode === 'supabase') {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('recipient_role', recipientRole)
        .eq('recipient_id', recipientId)
        .order('created_at', { ascending: false });
      assertSupabaseOk(error, 'getNotifications');
      return (data || []).map(fromNotificationRow);
    }
    if (mode === 'mongodb') {
      return NotificationModel.find({ recipientRole, recipientId }).sort({ createdAt: -1 }).lean();
    }
    return loadJsonStore()
      .notifications.filter((n) => n.recipientRole === recipientRole && n.recipientId === recipientId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async createNotification(notif) {
    if (mode === 'supabase') {
      const { data, error } = await supabase
        .from('notifications')
        .insert(toNotificationRow({ ...notif, isRead: false, createdAt: new Date().toISOString() }))
        .select('*')
        .single();
      assertSupabaseOk(error, 'createNotification');
      return fromNotificationRow(data);
    }
    if (mode === 'mongodb') {
      const created = await NotificationModel.create(notif);
      return created.toObject();
    }
    const store = loadJsonStore();
    const record = { ...notif, createdAt: new Date().toISOString(), isRead: false };
    store.notifications.unshift(record);
    saveJsonStore();
    return record;
  },

  async markNotificationsRead(recipientRole, recipientId, notificationId = null) {
    if (mode === 'supabase') {
      let q = supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('recipient_role', recipientRole)
        .eq('recipient_id', recipientId);
      if (notificationId) q = q.eq('notification_id', notificationId);
      const { error } = await q;
      assertSupabaseOk(error, 'markNotificationsRead');
      return true;
    }
    if (mode === 'mongodb') {
      const query = notificationId
        ? { recipientRole, recipientId, notificationId }
        : { recipientRole, recipientId };
      await NotificationModel.updateMany(query, { $set: { isRead: true } });
      return true;
    }
    const store = loadJsonStore();
    store.notifications = store.notifications.map((n) => {
      if (n.recipientRole === recipientRole && n.recipientId === recipientId) {
        if (!notificationId || n.notificationId === notificationId) {
          return { ...n, isRead: true };
        }
      }
      return n;
    });
    saveJsonStore();
    return true;
  },

  // Schemes (always return latest reference data from seed)
  async getSchemes() {
    return createSeedData().schemes;
  },

  // Reviews
  async getAllReviews() {
    if (mode === 'supabase') {
      const { data, error } = await supabase
        .from('reviews')
        .select('*')
        .order('created_at', { ascending: false });
      assertSupabaseOk(error, 'getAllReviews');
      return (data || []).map(fromReviewRow);
    }
    if (mode === 'mongodb') {
      return ReviewModel.find({}).sort({ createdAt: -1 }).lean();
    }
    const store = loadJsonStore();
    if (!Array.isArray(store.reviews)) {
      store.reviews = createSeedData().reviews || [];
      saveJsonStore();
    }
    return [...store.reviews].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async getReviewsByVendor(vendorId) {
    if (mode === 'supabase') {
      const { data, error } = await supabase
        .from('reviews')
        .select('*')
        .eq('vendor_id', vendorId)
        .order('created_at', { ascending: false });
      assertSupabaseOk(error, 'getReviewsByVendor');
      return (data || []).map(fromReviewRow);
    }
    if (mode === 'mongodb') {
      return ReviewModel.find({ vendorId }).sort({ createdAt: -1 }).lean();
    }
    const all = await this.getAllReviews();
    return all.filter((r) => r.vendorId === vendorId);
  },

  async createReview(review) {
    if (mode === 'supabase') {
      const { data, error } = await supabase
        .from('reviews')
        .insert(toReviewRow({ ...review, createdAt: new Date().toISOString() }))
        .select('*')
        .single();
      assertSupabaseOk(error, 'createReview');
      return fromReviewRow(data);
    }
    if (mode === 'mongodb') {
      const created = await ReviewModel.create(review);
      return created.toObject();
    }
    const store = loadJsonStore();
    if (!Array.isArray(store.reviews)) {
      store.reviews = createSeedData().reviews || [];
    }
    const record = { ...review, createdAt: new Date().toISOString() };
    store.reviews.unshift(record);
    saveJsonStore();
    return record;
  },
};
