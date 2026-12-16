import { hashPassword } from '../utils/crypto.js';

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function makeVendorIllustration(initials, bgHex, accentHex, badgeText) {
  const safeInitials = escapeXml(initials);
  const safeBadge = escapeXml(badgeText);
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
    <text x="320" y="193" text-anchor="middle" font-family="Arial, sans-serif" font-size="38" font-weight="700" fill="${bgHex}">${safeInitials}</text>
    <rect x="195" y="254" width="250" height="36" rx="18" fill="rgba(255,255,255,0.92)"/>
    <text x="320" y="278" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="700" fill="${bgHex}">${safeBadge}</text>
    <text x="320" y="328" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" fill="rgba(255,255,255,0.88)">VendorConnect Verified Registry Card</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function makeSampleDocument(docTitle, vendorName, vendorId) {
  const safeTitle = escapeXml(docTitle);
  const safeName = escapeXml(vendorName);
  const safeId = escapeXml(vendorId);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="340" viewBox="0 0 520 340">
    <rect width="520" height="340" rx="14" fill="#FAF8F2" stroke="#114232" stroke-width="3"/>
    <rect x="0" y="0" width="520" height="58" rx="12" fill="#114232"/>
    <text x="24" y="36" font-family="Arial, sans-serif" font-size="18" font-weight="700" fill="#FFFFFF">SAMPLE DEMONSTRATION DOCUMENT</text>
    <text x="24" y="102" font-family="Arial, sans-serif" font-size="15" font-weight="700" fill="#114232">${safeTitle}</text>
    <line x1="24" y1="118" x2="496" y2="118" stroke="#D7D0C0" stroke-width="1.5"/>
    <text x="24" y="152" font-family="Arial, sans-serif" font-size="14" fill="#334155">Applicant Name: ${safeName}</text>
    <text x="24" y="182" font-family="Arial, sans-serif" font-size="14" fill="#334155">Registry Reference: ${safeId}</text>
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
      photoUrl: '/images/vendors/fresh-greens.jpg',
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
      photoUrl: '/images/vendors/filter-kaapi.jpg',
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
      photoUrl: '/images/vendors/jasmine-garlands.jpg',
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
      photoUrl: '/images/vendors/cobbler-repair.jpg',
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
      photoUrl: '/images/vendors/fruit-corner.jpg',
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
      photoUrl: '/images/vendors/terracotta-crafts.jpg',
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
      photoUrl: '/images/vendors/mirchi-bajji.jpg',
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
      photoUrl: '/images/vendors/mobile-care.jpg',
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
    {
      vendorId: 'VC-BLR-2026-1009',
      fullName: 'Nagaraj Gowda',
      mobile: '9845123401',
      email: 'nagaraj@vendor.demo',
      passwordHash: vendorPass,
      businessName: 'Yelahanka Old Town Bakery & Hot Snacks',
      category: 'Snacks & Bakery',
      address: 'BB Road Bus Stand Lane, Near Yelahanka Circle',
      city: 'Bengaluru',
      locality: 'Yelahanka',
      description:
        'Freshly baked veg puffs, warm masala buns, Iyengar-style butter biscuits, and crisp evening samosas made daily.',
      operatingHours: '7:00 AM - 9:00 PM',
      photoUrl: '/images/vendors/bakery-snacks.jpg',
      documents: [
        {
          name: 'Yelahanka_Ward_ID_Demo.svg',
          type: 'Identity Proof',
          dataUrl: makeSampleDocument('Identity Proof (Demo Copy)', 'Nagaraj Gowda', 'VC-BLR-2026-1009'),
          uploadedAt: daysAgo(10),
          verified: true,
        },
      ],
      status: 'Approved',
      rejectionReason: '',
      missingDocumentNote: '',
      isVisible: true,
      isActive: true,
      featured: false,
      coordinates: { lat: 13.1007, lng: 77.5963, mapX: 48, mapY: 16 },
      reviewedBy: 'Officer Kavitha Rao',
      reviewedAt: daysAgo(8),
      createdAt: daysAgo(10),
      updatedAt: daysAgo(8),
    },
    {
      vendorId: 'VC-BLR-2026-1010',
      fullName: 'Kavitha Murthy',
      mobile: '9880234502',
      email: 'kavitha.v@vendor.demo',
      passwordHash: vendorPass,
      businessName: 'ITPL Gate Tender Coconut & Fruit Hub',
      category: 'Fruits & Juices',
      address: 'Whitefield Main Road, Near Hopefarm Signal',
      city: 'Bengaluru',
      locality: 'Whitefield',
      description:
        'Chilled tender coconuts, fresh watermelon & pineapple bowls, cold-pressed sugarcane juice, and seasonal mangoes for tech-park commuters.',
      operatingHours: '7:30 AM - 8:30 PM',
      photoUrl: '/images/vendors/fruit-corner.jpg',
      documents: [
        {
          name: 'Whitefield_Zone_Slip_Demo.svg',
          type: 'Zone Allocation Slip',
          dataUrl: makeSampleDocument('Municipal Zone Slip (Demo)', 'Kavitha Murthy', 'VC-BLR-2026-1010'),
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
      coordinates: { lat: 12.9822, lng: 77.7495, mapX: 88, mapY: 42 },
      reviewedBy: 'Officer Kavitha Rao',
      reviewedAt: daysAgo(7),
      createdAt: daysAgo(9),
      updatedAt: daysAgo(7),
    },
    {
      vendorId: 'VC-BLR-2026-1011',
      fullName: 'Imran Pasha',
      mobile: '9741345603',
      email: 'imran@vendor.demo',
      passwordHash: vendorPass,
      businessName: 'E-City Phase 1 Mobile & Cable Care',
      category: 'Electronics & Accessories',
      address: 'Hosur Road Service Lane, Near Infosys Gate 1',
      city: 'Bengaluru',
      locality: 'Electronic City',
      description:
        'Fast-charging USB-C cables, tempered glass guards, wired earphones, power bank rentals, and quick commuter phone care.',
      operatingHours: '9:00 AM - 9:00 PM',
      photoUrl: '/images/vendors/mobile-care.jpg',
      documents: [
        {
          name: 'ECity_Vendor_ID_Demo.svg',
          type: 'Identity Proof',
          dataUrl: makeSampleDocument('Identity Proof (Demo Copy)', 'Imran Pasha', 'VC-BLR-2026-1011'),
          uploadedAt: daysAgo(12),
          verified: true,
        },
      ],
      status: 'Approved',
      rejectionReason: '',
      missingDocumentNote: '',
      isVisible: true,
      isActive: true,
      featured: false,
      coordinates: { lat: 12.8452, lng: 77.6602, mapX: 74, mapY: 86 },
      reviewedBy: 'Officer Kavitha Rao',
      reviewedAt: daysAgo(10),
      createdAt: daysAgo(12),
      updatedAt: daysAgo(10),
    },
    {
      vendorId: 'VC-BLR-2026-1012',
      fullName: 'Shankarappa H.',
      mobile: '9900456704',
      email: 'shankarappa@vendor.demo',
      passwordHash: vendorPass,
      businessName: 'Kengeri Metro Book & Stationery Corner',
      category: 'Books & Stationery',
      address: 'Mysore Road Metro Walkway, Near Kengeri Bus Terminal',
      city: 'Bengaluru',
      locality: 'Kengeri',
      description:
        'School & college notebooks, pens, exam pads, Kannada & English paperbacks, and daily commuter stationery essentials.',
      operatingHours: '8:00 AM - 8:30 PM',
      photoUrl: '/images/vendors/books-stationery.jpg',
      documents: [
        {
          name: 'Kengeri_Survey_Slip_Demo.svg',
          type: 'Zone Allocation Slip',
          dataUrl: makeSampleDocument('Municipal Zone Slip (Demo)', 'Shankarappa H.', 'VC-BLR-2026-1012'),
          uploadedAt: daysAgo(11),
          verified: true,
        },
      ],
      status: 'Approved',
      rejectionReason: '',
      missingDocumentNote: '',
      isVisible: true,
      isActive: true,
      featured: false,
      coordinates: { lat: 12.9077, lng: 77.4848, mapX: 16, mapY: 68 },
      reviewedBy: 'Officer Kavitha Rao',
      reviewedAt: daysAgo(9),
      createdAt: daysAgo(11),
      updatedAt: daysAgo(9),
    },
    {
      vendorId: 'VC-BLR-2026-1013',
      fullName: 'Fathima Begum',
      mobile: '9611567805',
      email: 'fathima@vendor.demo',
      passwordHash: vendorPass,
      businessName: 'Koramangala 4th Block Chai & Tiffin Cart',
      category: 'Street Food & Beverages',
      address: '80 Feet Road, Near BDA Complex Corner',
      city: 'Bengaluru',
      locality: 'Koramangala',
      description:
        'Hot ginger masala chai, bun maska, vegetable cutlets, and evening poha served in hygienic biodegradable cups.',
      operatingHours: '6:30 AM - 11:30 AM, 4:00 PM - 9:00 PM',
      photoUrl: '/images/vendors/filter-kaapi.jpg',
      documents: [
        {
          name: 'Koramangala_FSSAI_Demo.svg',
          type: 'Food Hygiene Certificate',
          dataUrl: makeSampleDocument('FSSAI Hygiene Certificate (Demo)', 'Fathima Begum', 'VC-BLR-2026-1013'),
          uploadedAt: daysAgo(13),
          verified: true,
        },
      ],
      status: 'Approved',
      rejectionReason: '',
      missingDocumentNote: '',
      isVisible: true,
      isActive: true,
      featured: false,
      coordinates: { lat: 12.9352, lng: 77.6245, mapX: 64, mapY: 62 },
      reviewedBy: 'Officer Kavitha Rao',
      reviewedAt: daysAgo(10),
      createdAt: daysAgo(13),
      updatedAt: daysAgo(10),
    },
    {
      vendorId: 'VC-BLR-2026-1014',
      fullName: 'Siddappa R.',
      mobile: '9448678906',
      email: 'siddappa@vendor.demo',
      passwordHash: vendorPass,
      businessName: 'HSR Agara Fresh Greens & Millets',
      category: 'Fresh Produce & Vegetables',
      address: '27th Main Road Corner, Near Agara Bus Stop',
      city: 'Bengaluru',
      locality: 'HSR Layout',
      description:
        'Morning harvest of palak, methi, ridge gourd, country tomatoes, and locally packed ragi & foxtail millet.',
      operatingHours: '6:00 AM - 1:00 PM, 4:30 PM - 8:00 PM',
      photoUrl: '/images/vendors/fresh-greens.jpg',
      documents: [
        {
          name: 'HSR_Identity_Demo.svg',
          type: 'Identity Proof',
          dataUrl: makeSampleDocument('Identity Proof (Demo Copy)', 'Siddappa R.', 'VC-BLR-2026-1014'),
          uploadedAt: daysAgo(7),
          verified: true,
        },
      ],
      status: 'Approved',
      rejectionReason: '',
      missingDocumentNote: '',
      isVisible: true,
      isActive: true,
      featured: false,
      coordinates: { lat: 12.9121, lng: 77.6446, mapX: 70, mapY: 70 },
      reviewedBy: 'Officer Kavitha Rao',
      reviewedAt: daysAgo(5),
      createdAt: daysAgo(7),
      updatedAt: daysAgo(5),
    },
    {
      vendorId: 'VC-BLR-2026-1015',
      fullName: 'Padmavathi S.',
      mobile: '9980789007',
      email: 'padmavathi@vendor.demo',
      passwordHash: vendorPass,
      businessName: 'Vijayanagar Metro Pooja & Flower Basket',
      category: 'Flowers & Pooja Items',
      address: 'Chord Road Pedestrian Plaza, Near Vijayanagar Metro',
      city: 'Bengaluru',
      locality: 'Vijayanagar',
      description:
        'Fresh Madurai jasmine, marigold torans, mango leaves, bilva patre, and daily morning pooja flower packs.',
      operatingHours: '5:30 AM - 8:00 PM',
      photoUrl: '/images/vendors/jasmine-garlands.jpg',
      documents: [
        {
          name: 'Vijayanagar_ID_Demo.svg',
          type: 'Identity Proof',
          dataUrl: makeSampleDocument('Identity Proof (Demo Copy)', 'Padmavathi S.', 'VC-BLR-2026-1015'),
          uploadedAt: daysAgo(6),
          verified: true,
        },
      ],
      status: 'Approved',
      rejectionReason: '',
      missingDocumentNote: '',
      isVisible: true,
      isActive: true,
      featured: false,
      coordinates: { lat: 12.9719, lng: 77.5326, mapX: 22, mapY: 48 },
      reviewedBy: 'Officer Kavitha Rao',
      reviewedAt: daysAgo(4),
      createdAt: daysAgo(6),
      updatedAt: daysAgo(4),
    },
    {
      vendorId: 'VC-BLR-2026-1016',
      fullName: 'Raju Vishwakarma',
      mobile: '9739890108',
      email: 'raju@vendor.demo',
      passwordHash: vendorPass,
      businessName: 'Banashankari Quick Alter & Stitch Point',
      category: 'Tailoring & Repair Services',
      address: 'Outer Ring Road Service Bay, Near Banashankari Temple',
      city: 'Bengaluru',
      locality: 'Banashankari',
      description:
        'Instant trouser hemming, blouse alteration, school bag zip replacement, and leather footwear stitching at fair rates.',
      operatingHours: '9:00 AM - 8:30 PM',
      photoUrl: '/images/vendors/cobbler-repair.jpg',
      documents: [
        {
          name: 'BSK_Artisan_ID_Demo.svg',
          type: 'Identity Proof',
          dataUrl: makeSampleDocument('Identity Proof (Demo Copy)', 'Raju Vishwakarma', 'VC-BLR-2026-1016'),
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
      coordinates: { lat: 12.9255, lng: 77.5468, mapX: 28, mapY: 72 },
      reviewedBy: 'Officer Kavitha Rao',
      reviewedAt: daysAgo(6),
      createdAt: daysAgo(8),
      updatedAt: daysAgo(6),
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
      title: 'PM SVANidhi (Restructured & Extended till March 31, 2030)',
      titleKn: 'ಪಿಎಂ ಸ್ವನಿಧಿ ಯೋಜನೆ (2030ರ ಮಾರ್ಚ್ 31ರವರೆಗೆ ವಿಸ್ತರಣೆ)',
      badge: 'Financial Assistance',
      lastUpdated: 'Updated 2026',
      lastUpdatedKn: '2026 ರಂದು ನವೀಕರಿಸಲಾಗಿದೆ',
      highlights: [
        'Extended till Mar 31, 2030',
        'Tranches: ₹15,000 → ₹25,000 → ₹50,000',
        '7% p.a. Interest Subsidy',
        'UPI-Linked RuPay Credit Card (up to ₹30,000)',
      ],
      highlightsKn: [
        'ಮಾರ್ಚ್ 31, 2030 ರವರೆಗೆ ವಿಸ್ತರಿಸಲಾಗಿದೆ',
        'ಕಂತುಗಳು: ₹15,000 → ₹25,000 → ₹50,000',
        'ವಾರ್ಷಿಕ 7% ಬಡ್ಡಿ ಸಹಾಯಧನ',
        'ಯುಪಿಐ ಲಿಂಕ್ಡ್ ರೂಪೇ ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್ (₹30,000 ವರೆಗೆ)',
      ],
      summary:
        'Restructured central sector micro-credit scheme extended through March 31, 2030 across statutory towns, census towns, and peri-urban areas. Offers enhanced collateral-free working capital loans of up to ₹15,000 (1st tranche, 12 months), ₹25,000 (2nd tranche, 18 months), and ₹50,000 (3rd tranche, 36 months) with 7% annual interest subsidy, plus a UPI-linked RuPay Credit Card (limit up to ₹30,000) after repaying the 2nd tranche.',
      summaryKn:
        'ಮಾರ್ಚ್ 31, 2030ರವರೆಗೆ ವಿಸ್ತರಿಸಲಾದ ಕೇಂದ್ರ ಸರ್ಕಾರದ ಕಿರು ಸಾಲ ಯೋಜನೆ. ಭದ್ರತೆ ರಹಿತ ದುಡಿಯುವ ಬಂಡವಾಳ ಸಾಲವನ್ನು ₹15,000 (ಮೊದಲ ಹಂತ), ₹25,000 (ಎರಡನೇ ಹಂತ) ಮತ್ತು ₹50,000 (ಮೂರನೇ ಹಂತ) ವರೆಗೆ 7% ಬಡ್ಡಿ ಸಹಾಯಧನದೊಂದಿಗೆ ನೀಡಲಾಗುತ್ತದೆ. 2ನೇ ಹಂತ ಮರುಪಾವತಿಯ ನಂತರ ₹30,000 ವರೆಗಿನ ಯುಪಿಐ ರೂಪೇ ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್ ಸೌಲಭ್ಯವೂ ಲಭ್ಯವಿದೆ.',
      eligibilityInfo:
        'Available via official PM SVANidhi / JanSamarth portals to street vendors holding a Certificate of Vending (CoV), Identity Card, or Letter of Recommendation (LoR) from Urban Local Bodies.',
      eligibilityInfoKn:
        'ನಗರ ಸ್ಥಳೀಯ ಸಂಸ್ಥೆಗಳಿಂದ (ULB) ವ್ಯಾಪಾರ ಪ್ರಮಾಣಪತ್ರ (CoV), ಗುರುತಿನ ಚೀಟಿ ಅಥವಾ ಶಿಫಾರಸು ಪತ್ರ (LoR) ಹೊಂದಿರುವ ಬೀದಿ ವ್ಯಾಪಾರಿಗಳಿಗೆ ಅಧಿಕೃತ ಪಿಎಂ ಸ್ವನಿಧಿ / ಜನಸಮರ್ಥ್ ಪೋರ್ಟಲ್‌ಗಳ ಮೂಲಕ ಲಭ್ಯವಿದೆ.',
      documentsRequired: [
        'Aadhaar Card linked with active mobile number',
        'Certificate of Vending (CoV) / ULB Letter of Recommendation',
        'Active Savings Bank Account & UPI QR',
      ],
      documentsRequiredKn: [
        'ಸಕ್ರಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಗೆ ಲಿಂಕ್ ಆದ ಆಧಾರ್ ಕಾರ್ಡ್',
        'ವ್ಯಾಪಾರ ಪ್ರಮಾಣಪತ್ರ (CoV) / ನಗರ ಸ್ಥಳೀಯ ಸಂಸ್ಥೆಯ ಶಿಫಾರಸು ಪತ್ರ',
        'ಸಕ್ರಿಯ ಉಳಿತಾಯ ಬ್ಯಾಂಕ್ ಖಾತೆ ಮತ್ತು ಯುಪಿಐ ಕ್ಯೂಆರ್',
      ],
      officialUrl: 'https://pmsvanidhi.mohua.gov.in/',
      officialNote:
        'Reference Info Only: Apply directly on the official PM SVANidhi portal or via participating banks/CSCs. VendorConnect does not submit loan applications.',
      officialNoteKn:
        'ಮಾಹಿತಿಗಾಗಿ ಮಾತ್ರ: ಅಧಿಕೃತ ಪಿಎಂ ಸ್ವನಿಧಿ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಅಥವಾ ಭಾಗವಹಿಸುವ ಬ್ಯಾಂಕ್‌ಗಳು/ಸಿಎಸ್‌ಸಿ ಕೇಂದ್ರಗಳ ಮೂಲಕ ನೇರವಾಗಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ. ವೆಂಡರ್‌ಕನೆಕ್ಟ್ ಸಾಲದ ಅರ್ಜಿಗಳನ್ನು ಸಲ್ಲಿಸುವುದಿಲ್ಲ.',
    },
    {
      id: 'SCH-02',
      title: 'SVANidhi se Samriddhi & Social Security Linkages',
      titleKn: 'ಸ್ವನಿಧಿ ಸೇ ಸಮೃದ್ಧಿ ಮತ್ತು ಸಾಮಾಜಿಕ ಭದ್ರತಾ ಯೋಜನೆಗಳು',
      badge: 'Social Security',
      lastUpdated: 'Updated 2026',
      lastUpdatedKn: '2026 ರಂದು ನವೀಕರಿಸಲಾಗಿದೆ',
      highlights: [
        'Ayushman Bharat PM-JAY Health Cover',
        'PMJJBY & PMSBY Insurance',
        'PM-SYM Pension & NFSA Ration Linkage',
      ],
      highlightsKn: [
        'ಆಯುಷ್ಮಾನ್ ಭಾರತ್ PM-JAY ಆರೋಗ್ಯ ವಿಮೆ',
        'PMJJBY ಮತ್ತು PMSBY ವಿಮಾ ಸೌಲಭ್ಯ',
        'PM-SYM ಪಿಂಚಣಿ ಮತ್ತು NFSA ಪಡಿತರ ಜೋಡಣೆ',
      ],
      summary:
        'Socio-economic profiling initiative linking PM SVANidhi vendor families to 8+ central welfare safety nets: Pradhan Mantri Jeevan Jyoti Bima Yojana (life cover), Pradhan Mantri Suraksha Bima Yojana (accident cover), Ayushman Bharat PM-JAY (health coverage), One Nation One Ration Card (NFSA), PM Shram Yogi Maandhan (pension), and Janani Suraksha / PMMVY.',
      summaryKn:
        'ಪಿಎಂ ಸ್ವನಿಧಿ ವ್ಯಾಪಾರಿ ಕುಟುಂಬಗಳನ್ನು ಆಯುಷ್ಮಾನ್ ಭಾರತ್ ಆರೋಗ್ಯ ವಿಮೆ, ಪ್ರಧಾನ ಮಂತ್ರಿ ಜೀವನ ಜ್ಯೋತಿ ಮತ್ತು ಸುರಕ್ಷಾ ವಿಮಾ ಯೋಜನೆ, ಪಿಂಚಣಿ ಮತ್ತು ಪಡಿತರ ಸೌಲಭ್ಯಗಳೊಂದಿಗೆ ಜೋಡಿಸುವ ಸಮಗ್ರ ಕಲ್ಯಾಣ ಅಭಿಯಾನ.',
      eligibilityInfo:
        'Covers PM SVANidhi beneficiaries and their family members profiled through Urban Local Body camps and Common Service Centres (CSCs).',
      eligibilityInfoKn:
        'ನಗರ ಸ್ಥಳೀಯ ಸಂಸ್ಥೆಯ ಶಿಬಿರಗಳು ಮತ್ತು ಸಾಮಾನ್ಯ ಸೇವಾ ಕೇಂದ್ರಗಳ (CSC) ಮೂಲಕ ಪ್ರೊಫೈಲ್ ಮಾಡಲಾದ ಪಿಎಂ ಸ್ವನಿಧಿ ಫಲಾನುಭವಿಗಳು ಮತ್ತು ಅವರ ಕುಟುಂಬ ಸದಸ್ಯರಿಗೆ ಅನ್ವಯಿಸುತ್ತದೆ.',
      documentsRequired: [
        'PM SVANidhi Application / CoV Reference',
        'Aadhaar & Ration Card / Family ID',
        'Bank Account details for DBT / Insurance auto-debit',
      ],
      documentsRequiredKn: [
        'ಪಿಎಂ ಸ್ವನಿಧಿ ಅರ್ಜಿ / CoV ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ',
        'ಆಧಾರ್ ಮತ್ತು ಪಡಿತರ ಚೀಟಿ / ಕುಟುಂಬ ಗುರುತಿನ ಚೀಟಿ',
        'DBT / ವಿಮಾ ಆಟೋ-ಡೆಬಿಟ್‌ಗಾಗಿ ಬ್ಯಾಂಕ್ ಖಾತೆ ವಿವರಗಳು',
      ],
      officialUrl: 'https://pmsvanidhi.mohua.gov.in/',
      officialNote:
        'Contact your Municipal Urban Vending Cell (DAY-NULM) or nearest CSC for socio-economic profiling camps.',
      officialNoteKn:
        'ಸಾಮಾಜಿಕ-ಆರ್ಥಿಕ ಪ್ರೊಫೈಲಿಂಗ್ ಶಿಬಿರಗಳಿಗಾಗಿ ನಿಮ್ಮ ನಗರಸಭೆ ವ್ಯಾಪಾರ ಘಟಕ (DAY-NULM) ಅಥವಾ ಹತ್ತಿರದ ಸಿಎಸ್‌ಸಿ ಕೇಂದ್ರವನ್ನು ಸಂಪರ್ಕಿಸಿ.',
    },
    {
      id: 'SCH-03',
      title: 'PM Vishwakarma (Artisans, Cobblers, Tailors & Craft Vendors)',
      titleKn: 'ಪಿಎಂ ವಿಶ್ವಕರ್ಮ ಯೋಜನೆ (ಕುಶಲಕರ್ಮಿಗಳು, ಚಮ್ಮಾರರು, ದರ್ಜಿಗಳು)',
      badge: 'Artisans & Micro-Enterprises',
      lastUpdated: 'Updated 2026',
      lastUpdatedKn: '2026 ರಂದು ನವೀಕರಿಸಲಾಗಿದೆ',
      highlights: [
        '₹15,000 Toolkit E-Voucher Grant',
        '₹500/day Skill Training Stipend',
        'Loans up to ₹3 Lakh at 5% Interest',
      ],
      highlightsKn: [
        '₹15,000 ಉಪಕರಣಗಳ ಇ-ವೋಚರ್ ಅನುದಾನ',
        'ದಿನಕ್ಕೆ ₹500 ಕೌಶಲ್ಯ ತರಬೇತಿ ಭತ್ಯೆ',
        '5% ಬಡ್ಡಿದರದಲ್ಲಿ ₹3 ಲಕ್ಷದವರೆಗೆ ಸಾಲ',
      ],
      summary:
        'Central welfare scheme supporting traditional artisans and service vendors—including cobblers, tailors, basket/mat weavers, pottery artisans, and garland makers—with formal PM Vishwakarma ID & Certificate, ₹500/day training stipend, up to ₹15,000 toolkit e-voucher, and collateral-free enterprise credit (₹1 lakh 1st tranche + ₹2 lakh 2nd tranche at 5% capped interest).',
      summaryKn:
        'ಚಮ್ಮಾರರು, ದರ್ಜಿಗಳು, ಕುಂಬಾರರು, ಬುಟ್ಟಿ ಹೆಣೆಯುವವರು ಮತ್ತು ಹೂವಿನ ಮಾಲೆ ತಯಾರಕರಿಗೆ ಪಿಎಂ ವಿಶ್ವಕರ್ಮ ಗುರುತಿನ ಚೀಟಿ, ದಿನಕ್ಕೆ ₹500 ತರಬೇತಿ ಭತ್ಯೆ, ₹15,000 ವರೆಗಿನ ಉಪಕರಣ ಸಹಾಯಧನ ಮತ್ತು 5% ಬಡ್ಡಿದರದಲ್ಲಿ ₹3 ಲಕ್ಷದವರೆಗೆ ಸಾಲ ಸೌಲಭ್ಯ.',
      eligibilityInfo:
        'Open to self-employed artisans across 18 traditional trades verified via Gram Panchayat / Urban Local Body (ULB) and District Implementation Committee.',
      eligibilityInfoKn:
        'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ / ನಗರ ಸ್ಥಳೀಯ ಸಂಸ್ಥೆ (ULB) ಮತ್ತು ಜಿಲ್ಲಾ ಅನುಷ್ಠಾನ ಸಮಿತಿಯಿಂದ ಪರಿಶೀಲಿಸಲ್ಪಟ್ಟ 18 ಸಾಂಪ್ರದಾಯಿಕ ವೃತ್ತಿಗಳ ಸ್ವಯಂ ಉದ್ಯೋಗಿ ಕುಶಲಕರ್ಮಿಗಳಿಗೆ ಲಭ್ಯವಿದೆ.',
      documentsRequired: [
        'Aadhaar Card & Mobile Number',
        'Bank Account Passbook',
        'Ration Card / Family Member Aadhaar',
      ],
      documentsRequiredKn: [
        'ಆಧಾರ್ ಕಾರ್ಡ್ ಮತ್ತು ಮೊಬೈಲ್ ಸಂಖ್ಯೆ',
        'ಬ್ಯಾಂಕ್ ಖಾತೆ ಪಾಸ್‌ಬುಕ್',
        'ಪಡಿತರ ಚೀಟಿ / ಕುಟುಂಬ ಸದಸ್ಯರ ಆಧಾರ್',
      ],
      officialUrl: 'https://pmvishwakarma.gov.in/',
      officialNote:
        'Register free of cost at authorized Common Service Centres (CSCs) on the PM Vishwakarma portal.',
      officialNoteKn:
        'ಪಿಎಂ ವಿಶ್ವಕರ್ಮ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಅಧಿಕೃತ ಸಾಮಾನ್ಯ ಸೇವಾ ಕೇಂದ್ರಗಳಲ್ಲಿ (CSC) ಉಚಿತವಾಗಿ ನೋಂದಾಯಿಸಿಕೊಳ್ಳಿ.',
    },
    {
      id: 'SCH-04',
      title: 'Digital Onboarding & UPI Cashback Incentive (up to ₹1,600)',
      titleKn: 'ಡಿಜಿಟಲ್ ಪಾವತಿ ಮತ್ತು ಯುಪಿಐ ಕ್ಯಾಶ್‌ಬ್ಯಾಕ್ ಪ್ರೋತ್ಸಾಹಕ (₹1,600 ವರೆಗೆ)',
      badge: 'Digital Empowerment',
      lastUpdated: 'Updated 2026',
      lastUpdatedKn: '2026 ರಂದು ನವೀಕರಿಸಲಾಗಿದೆ',
      highlights: [
        'Up to ₹1,600 Total Cashback',
        'Retail + Wholesale UPI Incentives',
        'Builds Formal Credit Score',
      ],
      highlightsKn: [
        '₹1,600 ವರೆಗೆ ಒಟ್ಟು ಕ್ಯಾಶ್‌ಬ್ಯಾಕ್',
        'ಚಿಲ್ಲರೆ ಮತ್ತು ಸಗಟು ಯುಪಿಐ ಪ್ರೋತ್ಸಾಹಧನ',
        'ಅಧಿಕೃತ ಕ್ರೆಡಿಟ್ ಸ್ಕೋರ್ ನಿರ್ಮಾಣ',
      ],
      summary:
        'Under the restructured PM SVANidhi digital adoption drive, vendors using verified merchant UPI QR codes for retail customer sales and wholesale stock purchases can earn up to ₹1,600 in cashback incentives while building verifiable digital transaction history for higher credit tranches and RuPay credit cards.',
      summaryKn:
        'ಪರಿಷ್ಕೃತ ಪಿಎಂ ಸ್ವನಿಧಿ ಡಿಜಿಟಲ್ ಅಭಿಯಾನದಡಿ ಯುಪಿಐ ಕ್ಯೂಆರ್ ಮೂಲಕ ವ್ಯಾಪಾರ ಮಾಡುವ ಬೀದಿ ವ್ಯಾಪಾರಿಗಳಿಗೆ ಚಿಲ್ಲರೆ ಮತ್ತು ಸಗಟು ಪಾವತಿಗಳ ಮೇಲೆ ₹1,600 ವರೆಗೆ ಕ್ಯಾಶ್‌ಬ್ಯಾಕ್ ಹಾಗೂ ಉತ್ತಮ ಕ್ರೆಡಿಟ್ ಇತಿಹಾಸ ನಿರ್ಮಾಣ ಸೌಲಭ್ಯ.',
      eligibilityInfo:
        'Available to verified street vendors onboarding onto approved UPI QR payment aggregators and participating banks.',
      eligibilityInfoKn:
        'ಅನುಮೋದಿತ ಯುಪಿಐ ಕ್ಯೂಆರ್ ಪಾವತಿ ಸೇವೆಗಳು ಮತ್ತು ಭಾಗವಹಿಸುವ ಬ್ಯಾಂಕ್‌ಗಳಲ್ಲಿ ನೋಂದಾಯಿಸುವ ಪರಿಶೀಲಿತ ಬೀದಿ ವ್ಯಾಪಾರಿಗಳಿಗೆ ಲಭ್ಯವಿದೆ.',
      documentsRequired: [
        'Bank-linked mobile number',
        'PAN or Aadhaar KYC with bank',
        'Merchant UPI QR Handle & CoV / SVANidhi ID',
      ],
      documentsRequiredKn: [
        'ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ಲಿಂಕ್ ಆದ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ',
        'ಬ್ಯಾಂಕ್‌ನೊಂದಿಗೆ ಪ್ಯಾನ್ ಅಥವಾ ಆಧಾರ್ KYC',
        'ವ್ಯಾಪಾರಿ ಯುಪಿಐ ಕ್ಯೂಆರ್ ಹ್ಯಾಂಡಲ್ ಮತ್ತು CoV / ಸ್ವನಿಧಿ ಐಡಿ',
      ],
      officialUrl: 'https://pmsvanidhi.mohua.gov.in/',
      officialNote:
        'Ensure your merchant UPI handle is linked to the same bank account registered on the official portal.',
      officialNoteKn:
        'ನಿಮ್ಮ ವ್ಯಾಪಾರಿ ಯುಪಿಐ ಹ್ಯಾಂಡಲ್ ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ನೋಂದಾಯಿಸಿದ ಅದೇ ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ಲಿಂಕ್ ಆಗಿರುವುದನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.',
    },
    {
      id: 'SCH-05',
      title: 'Street Vendors Act & DAY-NULM Vending Zone Rights',
      titleKn: 'ಬೀದಿ ವ್ಯಾಪಾರಿಗಳ ಕಾಯ್ದೆ ಮತ್ತು DAY-NULM ವ್ಯಾಪಾರ ವಲಯ ಹಕ್ಕುಗಳು',
      badge: 'Municipal Guidelines',
      lastUpdated: 'Updated 2026',
      lastUpdatedKn: '2026 ರಂದು ನವೀಕರಿಸಲಾಗಿದೆ',
      highlights: [
        'Certificate of Vending (CoV)',
        'Town Vending Committee (TVC)',
        'Designated Civic Vending Zones',
      ],
      highlightsKn: [
        'ವ್ಯಾಪಾರ ಪ್ರಮಾಣಪತ್ರ (CoV)',
        'ನಗರ ವ್ಯಾಪಾರ ಸಮಿತಿ (TVC)',
        'ನಿಗದಿತ ನಾಗರಿಕ ವ್ಯಾಪಾರ ವಲಯಗಳು',
      ],
      summary:
        'Implemented through Urban Local Bodies (such as BBMP in Bengaluru and city corporations across Karnataka) under DAY-NULM, guaranteeing Town Vending Committee surveys, formal Certificates of Vending (CoV), demarcated pedestrian vending bays, and legal protection against arbitrary eviction.',
      summaryKn:
        'ನಗರ ಸ್ಥಳೀಯ ಸಂಸ್ಥೆಗಳು (ಬಿಬಿಎಂಪಿ ಮತ್ತು ನಗರ ಪಾಲಿಕೆಗಳು) ಮತ್ತು DAY-NULM ಮೂಲಕ ಜಾರಿಗೊಳಿಸಲಾದ ಕಾಯ್ದೆ: ವ್ಯಾಪಾರಿಗಳ ಸಮೀಕ್ಷೆ, ವ್ಯಾಪಾರ ಪ್ರಮಾಣಪತ್ರ (CoV), ನಿಗದಿತ ವ್ಯಾಪಾರ ವಲಯಗಳು ಮತ್ತು ಅನಾವಶ್ಯಕ ತೆರವಿನಿಂದ ರಕ್ಷಣೆ.',
      eligibilityInfo:
        'Applies to stationary, mobile, and weekly market street vendors surveyed by municipal Town Vending Committees.',
      eligibilityInfoKn:
        'ನಗರಸಭೆಯ ಟೌನ್ ವೆಂಡಿಂಗ್ ಸಮಿತಿಗಳಿಂದ ಸಮೀಕ್ಷೆ ಮಾಡಲ್ಪಟ್ಟ ಸ್ಥಿರ, ಸಂಚಾರಿ ಮತ್ತು ವಾರದ ಸಂತೆ ಬೀದಿ ವ್ಯಾಪಾರಿಗಳಿಗೆ ಅನ್ವಯಿಸುತ್ತದೆ.',
      documentsRequired: [
        'Recent passport-size photograph',
        'Proof of identity & residence',
        'Ward vending survey receipt / locality proof',
      ],
      documentsRequiredKn: [
        'ಇತ್ತೀಚಿನ ಪಾಸ್‌ಪೋರ್ಟ್ ಅಳತೆಯ ಭಾವಚಿತ್ರ',
        'ಗುರುತು ಮತ್ತು ವಾಸಸ್ಥಳದ ಪುರಾವೆ',
        'ವಾರ್ಡ್ ವ್ಯಾಪಾರ ಸಮೀಕ್ಷೆ ರಶೀದಿ / ಸ್ಥಳದ ಪುರಾವೆ',
      ],
      officialUrl: 'https://nulm.gov.in/',
      officialNote:
        'Municipal reference guide. Contact your Ward Office / Town Vending Committee for official CoV issuance.',
      officialNoteKn:
        'ನಗರಸಭೆಯ ಮಾರ್ಗದರ್ಶಿ ಮಾಹಿತಿ. ಅಧಿಕೃತ ವ್ಯಾಪಾರ ಪ್ರಮಾಣಪತ್ರಕ್ಕಾಗಿ (CoV) ನಿಮ್ಮ ವಾರ್ಡ್ ಕಚೇರಿ / ಟೌನ್ ವೆಂಡಿಂಗ್ ಸಮಿತಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ.',
    },
    {
      id: 'SCH-06',
      title: 'FSSAI FoSCoS Street Food Registration & Eat Right Street Hub',
      titleKn: 'FSSAI ಬೀದಿ ಆಹಾರ ನೋಂದಣಿ ಮತ್ತು ಸ್ವಚ್ಛ ಆಹಾರ ಮಾರ್ಗಸೂಚಿ',
      badge: 'Health & Hygiene',
      lastUpdated: 'Updated 2026',
      lastUpdatedKn: '2026 ರಂದು ನವೀಕರಿಸಲಾಗಿದೆ',
      highlights: [
        'Basic FSSAI Registration (₹100/yr)',
        'FoSTaC Hygiene Training',
        'Clean Street Food Hub Standards',
      ],
      highlightsKn: [
        'ಮೂಲಭೂತ FSSAI ನೋಂದಣಿ (ವರ್ಷಕ್ಕೆ ₹100)',
        'FoSTaC ನೈರ್ಮಲ್ಯ ತರಬೇತಿ',
        'ಸ್ವಚ್ಛ ಬೀದಿ ಆಹಾರ ಕೇಂದ್ರ ಮಾನದಂಡಗಳು',
      ],
      summary:
        'Food safety and hygiene compliance initiative for street food carts, tea/coffee stalls, and fresh-cut fruit vendors—guiding Basic FSSAI Registration via FoSCoS, FoSTaC street food hygiene certification, potable water storage, food-grade containers, and wet/dry waste segregation.',
      summaryKn:
        'ಬೀದಿ ಆಹಾರ ಬಂಡಿಗಳು, ಕಾಫಿ/ಟೀ ಮತ್ತು ಹಣ್ಣು ವ್ಯಾಪಾರಿಗಳಿಗೆ FoSCoS ಮೂಲಕ ಮೂಲಭೂತ FSSAI ನೋಂದಣಿ, ಆಹಾರ ಸುರಕ್ಷತಾ ತರಬೇತಿ, ಶುದ್ಧ ನೀರು ಮತ್ತು ತ್ಯಾಜ್ಯ ವಿಂಗಡಣೆ ಮಾರ್ಗದರ್ಶಿ.',
      eligibilityInfo:
        'Mandatory basic registration for small food businesses and street food vendors with annual turnover up to ₹12 lakh.',
      eligibilityInfoKn:
        'ವಾರ್ಷಿಕ ₹12 ಲಕ್ಷದವರೆಗೆ ವಹಿವಾಟು ಹೊಂದಿರುವ ಸಣ್ಣ ಆಹಾರ ವ್ಯಾಪಾರಿಗಳು ಮತ್ತು ಬೀದಿ ಆಹಾರ ವ್ಯಾಪಾರಿಗಳಿಗೆ ಕಡ್ಡಾಯ ಮೂಲಭೂತ ನೋಂದಣಿ.',
      documentsRequired: [
        'Aadhaar / Photo Identity Proof',
        'Passport-size photograph & stall photo',
        'Vending location address proof',
      ],
      documentsRequiredKn: [
        'ಆಧಾರ್ / ಭಾವಚಿತ್ರ ಗುರುತಿನ ಚೀಟಿ',
        'ಪಾಸ್‌ಪೋರ್ಟ್ ಅಳತೆಯ ಭಾವಚಿತ್ರ ಮತ್ತು ಅಂಗಡಿ ಫೋಟೋ',
        'ವ್ಯಾಪಾರ ಸ್ಥಳದ ವಿಳಾಸ ಪುರಾವೆ',
      ],
      officialUrl: 'https://foscos.fssai.gov.in/',
      officialNote:
        'Apply directly on the official FSSAI FoSCoS portal or attend municipal Food Safety training camps.',
      officialNoteKn:
        'ಅಧಿಕೃತ FSSAI FoSCoS ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ನೇರವಾಗಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ ಅಥವಾ ನಗರಸಭೆಯ ಆಹಾರ ಸುರಕ್ಷತಾ ತರಬೇತಿ ಶಿಬಿರಗಳಲ್ಲಿ ಭಾಗವಹಿಸಿ.',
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
    {
      reviewId: 'REV-2026-06',
      vendorId: 'VC-BLR-2026-1009',
      reviewerName: 'Harish N.',
      rating: 5,
      comment: 'Fresh hot puffs every evening right outside Yelahanka bus stand.',
      createdAt: daysAgo(3),
    },
    {
      reviewId: 'REV-2026-07',
      vendorId: 'VC-BLR-2026-1010',
      reviewerName: 'Sneha Nair',
      rating: 5,
      comment: 'Sweet tender coconuts and spotless clean fruit bowls near ITPL.',
      createdAt: daysAgo(2),
    },
    {
      reviewId: 'REV-2026-08',
      vendorId: 'VC-BLR-2026-1012',
      reviewerName: 'Praveen K.',
      rating: 4,
      comment: 'Very convenient for notebooks and pens on the walk to Kengeri Metro.',
      createdAt: daysAgo(2),
    },
    {
      reviewId: 'REV-2026-09',
      vendorId: 'VC-BLR-2026-1013',
      reviewerName: 'Roshni P.',
      rating: 5,
      comment: 'Best evening ginger tea and bun maska in Koramangala 4th Block.',
      createdAt: daysAgo(1),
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
