import mongoose from 'mongoose';

const adminSchema = new mongoose.Schema(
  {
    adminId: { type: String, required: true, unique: true },
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    designation: { type: String, default: 'Municipal Licensing Officer' },
    department: { type: String, default: 'Urban Street Vending Cell' },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

const supportTicketSchema = new mongoose.Schema(
  {
    ticketId: { type: String, required: true, unique: true },
    vendorId: { type: String, default: null },
    requesterName: { type: String, required: true },
    requesterContact: { type: String, required: true },
    category: {
      type: String,
      enum: ['Complaint', 'General Question', 'Registration Issue', 'Document Update', 'Zone Allocation'],
      default: 'General Question',
    },
    subject: { type: String, required: true },
    message: { type: String, required: true },
    status: {
      type: String,
      enum: ['Open', 'In Progress', 'Resolved'],
      default: 'Open',
    },
    adminResponse: { type: String, default: '' },
    respondedBy: { type: String, default: '' },
    respondedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const announcementSchema = new mongoose.Schema(
  {
    announcementId: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    titleKn: { type: String, default: '' },
    category: { type: String, default: 'Municipal Notice' },
    content: { type: String, required: true },
    contentKn: { type: String, default: '' },
    priority: { type: String, enum: ['Normal', 'Important', 'Urgent'], default: 'Normal' },
    publishedBy: { type: String, default: 'Municipal Urban Vending Cell' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const notificationSchema = new mongoose.Schema(
  {
    notificationId: { type: String, required: true, unique: true },
    recipientRole: { type: String, enum: ['vendor', 'admin'], required: true },
    recipientId: { type: String, required: true },
    type: {
      type: String,
      enum: [
        'registration_success',
        'application_approved',
        'application_rejected',
        'missing_documents',
        'announcement',
        'support_update',
      ],
      required: true,
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const reviewSchema = new mongoose.Schema(
  {
    reviewId: { type: String, required: true, unique: true },
    vendorId: { type: String, required: true, index: true },
    reviewerName: { type: String, required: true, trim: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

export const AdminModel = mongoose.models.Admin || mongoose.model('Admin', adminSchema);
export const SupportTicketModel =
  mongoose.models.SupportTicket || mongoose.model('SupportTicket', supportTicketSchema);
export const AnnouncementModel =
  mongoose.models.Announcement || mongoose.model('Announcement', announcementSchema);
export const NotificationModel =
  mongoose.models.Notification || mongoose.model('Notification', notificationSchema);
export const ReviewModel = mongoose.models.Review || mongoose.model('Review', reviewSchema);
