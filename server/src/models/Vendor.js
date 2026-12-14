import mongoose from 'mongoose';

const vendorSchema = new mongoose.Schema(
  {
    vendorId: { type: String, required: true, unique: true, index: true },
    fullName: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    businessName: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    locality: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    operatingHours: { type: String, required: true, trim: true },
    photoUrl: { type: String, default: '' },
    documents: [
      {
        name: String,
        type: String,
        dataUrl: String,
        uploadedAt: { type: Date, default: Date.now },
        verified: { type: Boolean, default: false },
      },
    ],
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
    },
    rejectionReason: { type: String, default: '' },
    missingDocumentNote: { type: String, default: '' },
    isVisible: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
    featured: { type: Boolean, default: false },
    coordinates: {
      lat: { type: Number, default: 12.9716 },
      lng: { type: Number, default: 77.5946 },
      mapX: { type: Number, default: 50 },
      mapY: { type: Number, default: 50 },
    },
    reviewedBy: { type: String, default: '' },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const VendorModel = mongoose.models.Vendor || mongoose.model('Vendor', vendorSchema);
