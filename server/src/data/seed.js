import { hashPassword } from '../utils/crypto.js';

function makeVendorIllustration(initials, bgHex, accentHex, badgeText) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bgHex}"/>
        <stop offset="100%" stop-color="${accentHex}"/>
      </linearGradient>
    </defs>
    <rect width="640" height="420" fill="url(#g)"/>
    <circle cx="540" cy="80" r="95" fill="rgba(255,255,255,0.08)"/>
    <circle cx="90" cy="360" r="120" fill="rgba(255,255,255,0.07)"/>
    <rect x="44" y="42" width="552" height="336" rx="22" fill="rgba(255,255,255,0.10)" stroke="rgba(255,255,255,0.22)" stroke-width="1.5"/>
    <circle cx="320" cy="175" r="56" fill="#FAF8F2" opacity="0.95"/>
    <text x="320" y="193" text-anchor="middle" font-family="Arial, sans-serif" font-size="38" font-weight="700" fill="${bgHex}">${initials}</text>
    <rect x="195" y="254" width="250" height="36" rx="18" fill="rgba(255,255,255,0.92)"/>
    <text x="320" y="278" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="700" fill="${bgHex}">${badgeText}</text>
    <text x="320" y="328" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" fill="rgba(255,255,255,0.88)">VendorConnect Verified Registry Card</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function makeSampleDocument(docTitle, vendorName, vendorId) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="340" viewBox="0 0 520 340">
    <rect width="520" height="340" rx="14" fill="#FAF8F2" stroke="#114232" stroke-width="3"/>
    <rect x="0" y="0" width="520" height="58" rx="12" fill="#114232"/>
    <text x="24" y="36" font-family="Arial, sans-serif" font-size="18" font-weight="700" fill="#FFFFFF">SAMPLE DEMONSTRATION DOCUMENT</text>
    <text x="24" y="102" font-family="Arial, sans-serif" font-size="15" font-weight="700" fill="#114232">${docTitle}</text>
    <line x1="24" y1="118" x2="496" y2="118" stroke="#D7D0C0" stroke-width="1.5"/>
    <text x="24" y="152" font-family="Arial, sans-serif" font-size="14" fill="#334155">Applicant Name: ${vendorName}</text>
    <text x="24" y="182" font-family="Arial, sans-serif" font-size="14" fill="#334155">Registry Reference: ${vendorId}</text>
    <text x="24" y="212" font-family="Arial, sans-serif" font-size="14" fill="#334155">Verification Status: Uploaded for Municipal Inspection</text>
    <rect x="24" y="246" width="210" height="54" rx="8" fill="#E8F3EE" stroke="#14533C"/>
    <text x="129" y="278" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" font-weight="700" fill="#14533C">DEMO ATTACHMENT PREVIEW</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function createSeedData() {
  const vendorPass = hashPassword('Vendor@123');
  const adminPass = hashPassword('Admin@123');
  const now = new Date();
  const daysAgo = (d) => new Date(now.getTime() - d * 86400000).toISOString();

  const vendors = [
    {
      vendorId: 'VC-BLR-2026-1001',
      fullName: 'Lakshmi Devi',
      mobile: '9845011223',
      email: 'lakshmi@vendor.demo',
      passwordHash: vendorPass,
      businessName: 'Malleshwaram Fresh Greens',
      category: 'Fresh Produce & Vegetables',
      address: '8th Cross, Sampige Road, Near Bus Stop',
      city: 'Bengaluru',
      locality: 'Malleshwaram',
      description:
        'Farm-fresh leafy greens, organic country vegetables, curry leaves, and seasonal gourds sourced daily from Doddaballapur farmers.',
      operatingHours: '6:30 AM - 1:30 PM, 4:30 PM - 8:30 PM',
      photoUrl: makeVendorIllustration('LD', '#0F3D2E', '#1F6E52', 'Fresh Produce & Greens'),
      documents: [
        {
          name: 'Aadhaar_Identity_Sample.svg',
          type: 'Identity Proof',
          dataUrl: makeSampleDocument('Identity Proof (Demo Copy)', 'Lakshmi Devi', 'VC-BLR-2026-1001'),
          uploadedAt: daysAgo(18),
          verified: true,
        },
        {
          name: 'Ward_Vending_Zone_Slip.svg',
          type: 'Zone Allocation Slip',
          dataUrl: makeSampleDocument('Municipal Zone Slip (Demo)', 'Lakshmi Devi', 'VC-BLR-2026-1001'),
          uploadedAt: daysAgo(18),
          verified: true,
        },
      ],
      status: 'Approved',
      rejectionReason: '',
      missingDocumentNote: '',
      isVisible: true,
      isActive: true,
      featured: true,
      coordinates: { lat: 13.0068, lng: 77.5699, mapX: 34, mapY: 28 },
      reviewedBy: 'Officer Kavitha Rao',
      reviewedAt: daysAgo(15),
      createdAt: daysAgo(18),
      updatedAt: daysAgo(15),
    },
    {
      vendorId: 'VC-BLR-2026-1002',
      fullName: 'Ramesh Gowda',
      mobile: '9880122334',
      email: 'ramesh@vendor.demo',
      passwordHash: vendorPass,
      businessName: 'Namma Filter Kaapi & Tiffin Cart',
      category: 'Street Food & Beverages',
      address: '4th Block Complex Outer Lane, Near BDA Park',
      city: 'Bengaluru',
      locality: 'Jayanagar',
      description:
        'Hygienic stainless-steel food cart serving authentic Chikmagalur filter coffee, hot idli-vada, and masala dosa with eco-friendly plates.',
      operatingHours: '6:00 AM - 11:30 AM, 4:00 PM - 8:00 PM',
      photoUrl: makeVendorIllustration('RG', '#14533C', '#2E7D5B', 'Filter Kaapi & Tiffin'),
      documents: [
        {
          name: 'FSSAI_Registration_Demo.svg',
          type: 'Food Hygiene Certificate',
          dataUrl: makeSampleDocument('FSSAI Hygiene Certificate (Demo)', 'Ramesh Gowda', 'VC-BLR-2026-1002'),
          uploadedAt: daysAgo(14),
          verified: true,
        },
      ],
      status: 'Approved',
      rejectionReason: '',
      missingDocumentNote: '',
      isVisible: true,
      isActive: true,
      featured: true,
      coordinates: { lat: 12.9299, lng: 77.5824, mapX: 46, mapY: 74 },
      reviewedBy: 'Officer Kavitha Rao',
      reviewedAt: daysAgo(12),
      createdAt: daysAgo(14),
      updatedAt: daysAgo(12),
    },
    {
      vendorId: 'VC-BLR-2026-1003',
      fullName: 'Savithramma',
      mobile: '9900233445',
      email: 'savithramma@vendor.demo',
      passwordHash: vendorPass,
      businessName: 'K.R. Market Jasmine & Garland Stall',
      category: 'Flowers & Pooja Items',
      address: 'Flower Market Pedestrian Arcade, Avenue Road Side',
      city: 'Bengaluru',
      locality: 'K.R. Market',
      description:
        'Traditional hand-woven jasmine, marigold, and rose garlands along with fresh tulsi, betel leaves, and festival pooja bundles.',
      operatingHours: '5:00 AM - 7:30 PM',
      photoUrl: makeVendorIllustration('SV', '#1B4D3E', '#8C6239', 'Flowers & Pooja Stall'),
      documents: [
        {
          name: 'Voter_ID_Demo.svg',
          type: 'Identity Proof',
          dataUrl: makeSampleDocument('Identity Proof (Demo Copy)', 'Savithramma', 'VC-BLR-2026-1003'),
          uploadedAt: daysAgo(20),
          verified: true,
        },
      ],
      status: 'Approved',
      rejectionReason: '',
      missingDocumentNote: '',
      isVisible: true,
      isActive: true,
      featured: true,
      coordinates: { lat: 12.9635, lng: 77.5759, mapX: 43, mapY: 54 },
      reviewedBy: 'Officer Kavitha Rao',
      reviewedAt: daysAgo(18),
      createdAt: daysAgo(20),
      updatedAt: daysAgo(18),
    },
    {
      vendorId: 'VC-BLR-2026-1004',
      fullName: 'Abdul Khader',
      mobile: '9741344556',
      email: 'abdul@vendor.demo',
      passwordHash: vendorPass,
      businessName: 'Indiranagar Quick Stitch & Cobbler',
      category: 'Tailoring & Repair Services',
      address: '100 Feet Road Service Lane, Near Metro Pillar 68',
      city: 'Bengaluru',
      locality: 'Indiranagar',
      description:
        'Same-day shoe sole repair, bag zipper replacement, umbrella fixing, and quick garment hemming at transparent municipal rates.',
      operatingHours: '9:00 AM - 8:30 PM',
      photoUrl: makeVendorIllustration('AK', '#0F3D2E', '#3A6B5C', 'Repair & Tailoring'),
      documents: [
        {
          name: 'Identity_Proof_Demo.svg',
          type: 'Identity Proof',
          dataUrl: makeSampleDocument('Identity Proof (Demo Copy)', 'Abdul Khader', 'VC-BLR-2026-1004'),
          uploadedAt: daysAgo(11),
          verified: true,
        },
      ],
      status: 'Approved',
      rejectionReason: '',
      missingDocumentNote: '',
      isVisible: true,
      isActive: true,
      featured: true,
      coordinates: { lat: 12.9784, lng: 77.6408, mapX: 76, mapY: 44 },
      reviewedBy: 'Officer Kavitha Rao',
      reviewedAt: daysAgo(9),
      createdAt: daysAgo(11),
      updatedAt: daysAgo(9),
    },
    {
      vendorId: 'VC-BLR-2026-1005',
      fullName: 'Manjunath Naik',
      mobile: '9611455667',
      email: 'manjunath@vendor.demo',
      passwordHash: vendorPass,
      businessName: 'Basavanagudi Seasonal Fruit Corner',
      category: 'Fruits & Juices',
      address: 'Gandhi Bazaar Main Road, Near Vidyarthi Bhavan Cross',
      city: 'Bengaluru',
      locality: 'Basavanagudi',
      description:
        'Freshly cut tropical fruit bowls, tender coconut, pomegranate juice, and seasonal Ratnagiri & Badami mangoes.',
      operatingHours: '7:30 AM - 9:00 PM',
      photoUrl: makeVendorIllustration('MN', '#164A37', '#4B7F52', 'Fresh Fruits & Juices'),
      documents: [
        {
          name: 'Vendor_ID_Doc_Demo.svg',
          type: 'Identity Proof',
          dataUrl: makeSampleDocument('Identity Proof (Demo Copy)', 'Manjunath Naik', 'VC-BLR-2026-1005'),
          uploadedAt: daysAgo(9),
          verified: true,
        },
      ],
      status: 'Approved',
      rejectionReason: '',
      missingDocumentNote: '',
      isVisible: true,
      isActive: true,
      featured: false,
      coordinates: { lat: 12.9447, lng: 77.5718, mapX: 38, mapY: 64 },
      reviewedBy: 'Officer Kavitha Rao',
      reviewedAt: daysAgo(7),
      createdAt: daysAgo(9),
      updatedAt: daysAgo(7),
    },
    {
      vendorId: 'VC-MYS-2026-1006',
      fullName: 'Geetha Kulkarni',
      mobile: '9448566778',
      email: 'geetha@vendor.demo',
      passwordHash: vendorPass,
      businessName: 'Devaraja Terracotta & Handicrafts',
      category: 'Handicrafts & Pottery',
      address: 'Sayyaji Rao Road Walkway, Near Clock Tower Zone',
      city: 'Mysuru',
      locality: 'Devaraja Market',
      description:
        'Eco-friendly clay water pots, hand-painted diyas, bamboo baskets, and traditional Channapatna wooden toys crafted by local artisans.',
      operatingHours: '9:30 AM - 8:00 PM',
      photoUrl: makeVendorIllustration('GK', '#1D4D3D', '#7A5C3E', 'Terracotta & Crafts'),
      documents: [
        {
          name: 'Artisan_Card_Demo.svg',
          type: 'Artisan Registration',
          dataUrl: makeSampleDocument('Artisan Card (Demo Copy)', 'Geetha Kulkarni', 'VC-MYS-2026-1006'),
          uploadedAt: daysAgo(8),
          verified: true,
        },
      ],
      status: 'Approved',
      rejectionReason: '',
      missingDocumentNote: '',
      isVisible: true,
      isActive: true,
      featured: false,
      coordinates: { lat: 12.3085, lng: 76.6524, mapX: 20, mapY: 82 },
      reviewedBy: 'Officer Kavitha Rao',
      reviewedAt: daysAgo(6),
      createdAt: daysAgo(8),
      updatedAt: daysAgo(6),
    },
    {
      vendorId: 'VC-BLR-2026-1007',
      fullName: 'Prakash Shetty',
      mobile: '9980677889',
      email: 'prakash@vendor.demo',
      passwordHash: vendorPass,
      businessName: 'Rajajinagar Hot Mirchi & Bajji',
      category: 'Street Food & Beverages',
      address: '1st Block, Dr. Rajkumar Road Evening Vending Zone',
      city: 'Bengaluru',
      locality: 'Rajajinagar',
      description:
        'Evening snacks cart offering Mangaluru buns, mirchi bajji, Maddur vada, and hot ginger tea using food-grade packaging.',
      operatingHours: '4:00 PM - 9:30 PM',
      photoUrl: makeVendorIllustration('PS', '#114232', '#6B5B35', 'Evening Snacks Cart'),
      documents: [
        {
          name: 'Identity_Proof_Prakash.svg',
          type: 'Identity Proof',
          dataUrl: makeSampleDocument('Identity Proof (Demo Copy)', 'Prakash Shetty', 'VC-BLR-2026-1007'),
          uploadedAt: daysAgo(2),
          verified: false,
        },
      ],
      status: 'Pending',
      rejectionReason: '',
      missingDocumentNote: 'Please upload a clean drinking-water & hygiene declaration if available.',
      isVisible: true,
      isActive: true,
      featured: false,
      coordinates: { lat: 12.9982, lng: 77.553, mapX: 24, mapY: 36 },
      reviewedBy: '',
      reviewedAt: null,
      createdAt: daysAgo(2),
      updatedAt: daysAgo(2),
    },
    {
      vendorId: 'VC-BLR-2026-1008',
      fullName: 'Suresh Babu',
      mobile: '9739788990',
      email: 'suresh@vendor.demo',
      passwordHash: vendorPass,
      businessName: 'Shivajinagar Quick Mobile Care',
      category: 'Electronics & Accessories',
      address: 'Russell Market Square, East Pedestal',
      city: 'Bengaluru',
      locality: 'Shivajinagar',
      description:
        'Tempered glass installation, charging cables, earphones, and minor phone battery/port assistance for daily commuters.',
      operatingHours: '10:00 AM - 8:30 PM',
      photoUrl: makeVendorIllustration('SB', '#0D3528', '#3F5E5A', 'Mobile Accessories'),
      documents: [
        {
          name: 'Address_Doc_Blurred.svg',
          type: 'Identity Proof',
          dataUrl: makeSampleDocument('Incomplete Address Proof (Demo)', 'Suresh Babu', 'VC-BLR-2026-1008'),
          uploadedAt: daysAgo(5),
          verified: false,
        },
      ],
      status: 'Rejected',
      rejectionReason:
        'Uploaded locality proof was unreadable. Please re-upload a clear identity/locality document and resubmit for inspection.',
      missingDocumentNote: 'Clear copy of locality residence or Ward Vending Survey slip required.',
      isVisible: true,
      isActive: true,
      featured: false,
      coordinates: { lat: 12.9857, lng: 77.6057, mapX: 59, mapY: 41 },
      reviewedBy: 'Officer Kavitha Rao',
      reviewedAt: daysAgo(3),
      createdAt: daysAgo(5),
      updatedAt: daysAgo(3),
    },
  ];

  const admins = [
    {
      adminId: 'ADM-MC-001',
      fullName: 'Kavitha Rao',
      email: 'admin@vendorconnect.gov.in',
      designation: 'Senior Municipal Licensing Officer',
      department: 'Urban Street Vending & Livelihood Cell',
      passwordHash: adminPass,
    },
  ];

  const announcements = [
    {
      announcementId: 'ANN-2026-01',
      title: 'Designated Pedestrian Vending Zones Extended in 6 Wards',
      titleKn: '6 ವಾರ್ಡ್‌ಗಳಲ್ಲಿ ಪಾದಚಾರಿ ವ್ಯಾಪಾರ ವಲಯಗಳ ವಿಸ್ತರಣೆ',
      category: 'Zone Policy',
      content:
        'Municipal Town Vending Committees have demarcated 140 additional solar-lit vending bays in Malleshwaram, Jayanagar, and Indiranagar. Approved vendors may display their VendorConnect ID at their stall.',
      contentKn:
        'ಮಲ್ಲೇಶ್ವರಂ, ಜಯನಗರ ಮತ್ತು ಇಂದಿರಾನಗರದಲ್ಲಿ 140 ಹೆಚ್ಚುವರಿ ಸೌರ ದೀಪದ ವ್ಯಾಪಾರ ಸ್ಥಳಗಳನ್ನು ಗುರುತಿಸಲಾಗಿದೆ. ಅನುಮೋದಿತ ವ್ಯಾಪಾರಿಗಳು ತಮ್ಮ VendorConnect ಗುರುತಿನ ಸಂಖ್ಯೆಯನ್ನು ಪ್ರದರ್ಶಿಸಬಹುದು.',
      priority: 'Important',
      publishedBy: 'Urban Street Vending & Livelihood Cell',
      isActive: true,
      createdAt: daysAgo(4),
    },
    {
      announcementId: 'ANN-2026-02',
      title: 'Monthly Food Hygiene & Digital Payment Awareness Camp',
      titleKn: 'ಮಾಸಿಕ ಆಹಾರ ಶುಚಿತ್ವ ಮತ್ತು ಡಿಜಿಟಲ್ ಪಾವತಿ ಜಾಗೃತಿ ಶಿಬಿರ',
      category: 'Training & Welfare',
      content:
        'A free half-day workshop on safe food handling, waste segregation, and UPI QR onboarding will be held at Town Hall Annexe on the 20th of this month from 10:00 AM to 1:00 PM.',
      contentKn:
        'ಸುರಕ್ಷಿತ ಆಹಾರ ನಿರ್ವಹಣೆ, ತ್ಯಾಜ್ಯ ವಿಂಗಡಣೆ ಮತ್ತು ಯುಪಿಐ ಕ್ಯೂಆರ್ ಬಳಕೆ ಕುರಿತು ಉಚಿತ ಕಾರ್ಯಾಗಾರವು ಈ ತಿಂಗಳ 20 ರಂದು ಬೆಳಿಗ್ಗೆ 10:00 ರಿಂದ ಮಧ್ಯಾಹ್ನ 1:00 ರವರೆಗೆ ಟೌನ್ ಹಾಲ್‌ನಲ್ಲಿ ನಡೆಯಲಿದೆ.',
      priority: 'Normal',
      publishedBy: 'Municipal Health & Digital Cell',
      isActive: true,
      createdAt: daysAgo(2),
    },
    {
      announcementId: 'ANN-2026-03',
      title: 'Monsoon Shelter & Tarpaulin Support Desk Open',
      titleKn: 'ಮಳೆಗಾಲದ ಆಶ್ರಯ ಮತ್ತು ಟಾರ್ಪಾಲಿನ್ ಸಹಾಯ ಕೇಂದ್ರ ಆರಂಭ',
      category: 'Notice',
      content:
        'Registered vendors operating in open pedestrian zones can submit inquiries at ward offices for weather-safe stall guidelines and storm-drain clearance requests.',
      contentKn:
        'ತೆರೆದ ವ್ಯಾಪಾರ ವಲಯಗಳಲ್ಲಿ ಕಾರ್ಯನಿರ್ವಹಿಸುವ ನೋಂದಾಯಿತ ವ್ಯಾಪಾರಿಗಳು ಮಳೆಗಾಲದ ಸುರಕ್ಷತಾ ಮಾರ್ಗಸೂಚಿಗಳಿಗಾಗಿ ವಾರ್ಡ್ ಕಚೇರಿಗಳಲ್ಲಿ ವಿಚಾರಿಸಬಹುದು.',
      priority: 'Urgent',
      publishedBy: 'Ward Operations Desk',
      isActive: true,
      createdAt: daysAgo(1),
    },
  ];

  const supportTickets = [
    {
      ticketId: 'SUP-2026-401',
      vendorId: 'VC-BLR-2026-1001',
      requesterName: 'Lakshmi Devi',
      requesterContact: '9845011223',
      category: 'Zone Allocation',
      subject: 'Request for shade canopy near Sampige Road bay #12',
      message:
        'Afternoon sunlight spoils leafy vegetables quickly. Could the ward team clarify if foldable green shade umbrellas are permitted in bay #12?',
      status: 'Resolved',
      adminResponse:
        'Approved! Foldable 6x6 ft dark-green umbrellas that do not obstruct pedestrian walkways are permitted in Sampige Road vending bays.',
      respondedBy: 'Officer Kavitha Rao',
      respondedAt: daysAgo(3),
      createdAt: daysAgo(6),
    },
    {
      ticketId: 'SUP-2026-402',
      vendorId: 'VC-BLR-2026-1008',
      requesterName: 'Suresh Babu',
      requesterContact: '9739788990',
      category: 'Document Update',
      subject: 'Need help uploading clear ward document',
      message:
        'My previous scan was blurred. Can I upload a PDF copy of my Ward Survey slip from the vendor dashboard?',
      status: 'In Progress',
      adminResponse:
        'Yes, PDF and PNG files up to 2.5 MB are supported in your Vendor Dashboard under "Upload / Update Documents". Once uploaded, let us know for re-review.',
      respondedBy: 'Officer Kavitha Rao',
      respondedAt: daysAgo(1),
      createdAt: daysAgo(2),
    },
    {
      ticketId: 'SUP-2026-403',
      vendorId: 'VC-BLR-2026-1007',
      requesterName: 'Prakash Shetty',
      requesterContact: '9980677889',
      category: 'Registration Issue',
      subject: 'Application verification timeline inquiry',
      message:
        'I submitted my application 2 days ago for the Rajajinagar evening snacks zone. Could you share when field verification takes place?',
      status: 'Open',
      adminResponse: '',
      respondedBy: '',
      respondedAt: null,
      createdAt: daysAgo(1),
    },
  ];

  const notifications = [
    {
      notificationId: 'NOTIF-101',
      recipientRole: 'vendor',
      recipientId: 'VC-BLR-2026-1001',
      type: 'application_approved',
      title: 'Application Approved',
      message:
        'Your VendorConnect registration (VC-BLR-2026-1001) has been approved by Municipal Licensing Officer Kavitha Rao. Your stall is now listed in the public directory.',
      isRead: false,
      createdAt: daysAgo(15),
    },
    {
      notificationId: 'NOTIF-102',
      recipientRole: 'vendor',
      recipientId: 'VC-BLR-2026-1001',
      type: 'support_update',
      title: 'Support Ticket SUP-2026-401 Resolved',
      message:
        'Officer Kavitha Rao replied to your inquiry about shade umbrellas in Malleshwaram bay #12.',
      isRead: false,
      createdAt: daysAgo(3),
    },
    {
      notificationId: 'NOTIF-103',
      recipientRole: 'vendor',
      recipientId: 'VC-BLR-2026-1007',
      type: 'registration_success',
      title: 'Registration Submitted',
      message:
        'Welcome to VendorConnect! Your application VC-BLR-2026-1007 is currently Pending municipal verification.',
      isRead: false,
      createdAt: daysAgo(2),
    },
    {
      notificationId: 'NOTIF-104',
      recipientRole: 'vendor',
      recipientId: 'VC-BLR-2026-1007',
      type: 'missing_documents',
      title: 'Optional Hygiene Document Requested',
      message:
        'To speed up approval for food stalls, please upload a food hygiene declaration in your dashboard.',
      isRead: false,
      createdAt: daysAgo(1),
    },
    {
      notificationId: 'NOTIF-105',
      recipientRole: 'vendor',
      recipientId: 'VC-BLR-2026-1008',
      type: 'application_rejected',
      title: 'Application Requires Re-submission',
      message:
        'Your application VC-BLR-2026-1008 was marked Rejected: Uploaded locality proof was unreadable. Please re-upload a clear identity/locality document.',
      isRead: false,
      createdAt: daysAgo(3),
    },
  ];

  const schemes = [
    {
      id: 'SCH-01',
      title: 'PM SVANidhi Micro-Credit Facility (Sample Reference)',
      titleKn: 'ಪಿಎಂ ಸ್ವನಿಧಿ ಕಿರು ಸಾಲ ಸೌಲಭ್ಯ (ಮಾದರಿ ಮಾಹಿತಿ)',
      badge: 'Financial Assistance',
      summary:
        'Collateral-free working capital micro-loan demonstration overview (₹10,000 first tranche, ₹20,000 second tranche, ₹50,000 third tranche) with interest subsidy on timely repayment.',
      summaryKn:
        'ಬೀದಿ ವ್ಯಾಪಾರಿಗಳಿಗೆ ಭದ್ರತೆ ರಹಿತ ದುಡಿಯುವ ಬಂಡವಾಳ ಸಾಲದ ಮಾದರಿ ಮಾಹಿತಿ (ಮೊದಲ ಹಂತ ₹10,000, ಎರಡನೇ ಹಂತ ₹20,000, ಮೂರನೇ ಹಂತ ₹50,000) ಹಾಗೂ ಸಮಯಕ್ಕೆ ಸರಿಯಾಗಿ ಮರುಪಾವತಿಗೆ ಬಡ್ಡಿ ಸಹಾಯಧನ.',
      eligibilityInfo:
        'Typically available via official government portals to street vendors holding a Certificate of Vending (CoV) or Letter of Recommendation from Urban Local Bodies.',
      documentsRequired: [
        'Aadhaar Card linked with active mobile number',
        'Certificate of Vending / Town Vending Committee ID',
        'Active Savings Bank Account passbook',
      ],
      officialNote:
        'Demonstration Info Only: Registering on VendorConnect does NOT automatically submit a loan application or guarantee government scheme eligibility.',
    },
    {
      id: 'SCH-02',
      title: 'Street Vendors (Protection of Livelihood) Registry Act Overview',
      titleKn: 'ಬೀದಿ ವ್ಯಾಪಾರಿಗಳ ಜೀವನೋಪಾಯ ಸಂರಕ್ಷಣಾ ಕಾಯ್ದೆ ಮಾಹಿತಿ',
      badge: 'Municipal Guidelines',
      summary:
        'Framework ensuring surveyed vendors receive designated vending zones, protection against arbitrary eviction, and representation on Town Vending Committees (TVC).',
      summaryKn:
        'ಸಮೀಕ್ಷೆ ಮಾಡಲ್ಪಟ್ಟ ವ್ಯಾಪಾರಿಗಳಿಗೆ ನಿಗದಿತ ವ್ಯಾಪಾರ ವಲಯಗಳು, ಅನಾವಶ್ಯಕ ತೆರವುಗಳಿಂದ ರಕ್ಷಣೆ ಮತ್ತು ಪಟ್ಟಣ ವ್ಯಾಪಾರ ಸಮಿತಿಯಲ್ಲಿ ಪ್ರಾತಿನಿಧ್ಯವನ್ನು ಖಚಿತಪಡಿಸುವ ಮಾರ್ಗಸೂಚಿ.',
      eligibilityInfo:
        'Applies to stationary, mobile, and weekly market street vendors surveyed by municipal authorities.',
      documentsRequired: [
        'Recent passport-size photograph',
        'Proof of residence / identity',
        'Proof of vending locality or survey receipt',
      ],
      officialNote:
        'Sample guidance compiled for educational community demonstration.',
    },
    {
      id: 'SCH-03',
      title: 'Digital Onboarding & UPI Cashback Incentive Program (Sample)',
      titleKn: 'ಡಿಜಿಟಲ್ ಪಾವತಿ ಮತ್ತು ಯುಪಿಐ ಪ್ರೋತ್ಸಾಹಕ ಯೋಜನೆ (ಮಾದರಿ)',
      badge: 'Digital Empowerment',
      summary:
        'Encourages street vendors to adopt QR-based digital payments by building verifiable transaction history and qualifying for small monthly cashback incentives.',
      summaryKn:
        'ಕ್ಯೂಆರ್ ಕೋಡ್ ಆಧಾರಿತ ಡಿಜಿಟಲ್ ಪಾವತಿಗಳನ್ನು ಅಳವಡಿಸಿಕೊಳ್ಳಲು ವ್ಯಾಪಾರಿಗಳನ್ನು ಪ್ರೋತ್ಸಾಹಿಸುವ ಮತ್ತು ಮಾಸಿಕ ಕ್ಯಾಶ್‌ಬ್ಯಾಕ್ ಪ್ರಯೋಜನಗಳನ್ನು ವಿವರಿಸುವ ಮಾದರಿ ಯೋಜನೆ.',
      eligibilityInfo:
        'Open to registered vendors using verified merchant UPI handles through participating banks.',
      documentsRequired: [
        'Bank-linked mobile number',
        'PAN or Aadhaar KYC with bank',
        'Vendor Registration Reference',
      ],
      officialNote:
        'Verify active bank/government circulars before applying on official portals.',
    },
    {
      id: 'SCH-04',
      title: 'Swachh Vending Cart & Food Safety Certification Drive',
      titleKn: 'ಸ್ವಚ್ಛ ವ್ಯಾಪಾರ ಬಂಡಿ ಮತ್ತು ಆಹಾರ ಸುರಕ್ಷತಾ ಪ್ರಮಾಣಪತ್ರ ಅಭಿಯಾನ',
      badge: 'Health & Hygiene',
      summary:
        'Municipal awareness initiative guiding street food vendors on basic FSSAI registration, covered food containers, clean water storage, and segregated waste bins.',
      summaryKn:
        'ಬೀದಿ ಆಹಾರ ವ್ಯಾಪಾರಿಗಳಿಗೆ ಮೂಲಭೂತ ಎಫ್‌ಎಸ್‌ಎಸ್‌ಎಐ ನೋಂದಣಿ, ಮುಚ್ಚಿದ ಆಹಾರ ಪಾತ್ರೆಗಳು, ಶುದ್ಧ ನೀರು ಮತ್ತು ತ್ಯಾಜ್ಯ ವಿಂಗಡಣೆ ಕುರಿತು ಮಹಾನಗರ ಪಾಲಿಕೆಯ ಜಾಗೃತಿ ಅಭಿಯಾನ.',
      eligibilityInfo:
        'Recommended for all food, beverage, juice, and fresh-cut fruit vendors operating in urban zones.',
      documentsRequired: [
        'Identity Proof',
        'Stall photograph showing waste bin & clean setup',
        'Basic Food Safety training attendance',
      ],
      officialNote:
        'Information provided for demonstration of municipal support portals.',
    },
  ];

  const reviews = [
    {
      reviewId: 'REV-2026-01',
      vendorId: 'VC-BLR-2026-1001',
      reviewerName: 'Ananya Sharma',
      rating: 5,
      comment: 'Always fresh greens every morning and super clean stall near Sampige Road bus stop.',
      createdAt: daysAgo(7),
    },
    {
      reviewId: 'REV-2026-02',
      vendorId: 'VC-BLR-2026-1001',
      reviewerName: 'Karthik M.',
      rating: 5,
      comment: 'Reasonable prices and polite service. Glad to see her verified on VendorConnect.',
      createdAt: daysAgo(3),
    },
    {
      reviewId: 'REV-2026-03',
      vendorId: 'VC-BLR-2026-1002',
      reviewerName: 'Deepak Rao',
      rating: 5,
      comment: 'Best filter coffee and crispy vada in Jayanagar 4th Block!',
      createdAt: daysAgo(5),
    },
    {
      reviewId: 'REV-2026-04',
      vendorId: 'VC-BLR-2026-1003',
      reviewerName: 'Meera Iyer',
      rating: 4,
      comment: 'Fresh jasmine garlands every festival morning.',
      createdAt: daysAgo(6),
    },
    {
      reviewId: 'REV-2026-05',
      vendorId: 'VC-BLR-2026-1004',
      reviewerName: 'Vikram S.',
      rating: 5,
      comment: 'Fixed my laptop bag zipper in 10 minutes at very fair rates.',
      createdAt: daysAgo(4),
    },
  ];

  return {
    vendors,
    admins,
    announcements,
    supportTickets,
    notifications,
    schemes,
    reviews,
  };
}
