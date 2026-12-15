// Real-world geographic utilities, geocoding helpers, and operating hours parser

export const DEFAULT_CENTER = { lat: 12.9716, lng: 77.5946 };

export const KNOWN_LOCATIONS = [
  { name: 'Malleshwaram, Bengaluru', lat: 13.0068, lng: 77.5699 },
  { name: 'Jayanagar, Bengaluru', lat: 12.9299, lng: 77.5824 },
  { name: 'K.R. Market, Bengaluru', lat: 12.9635, lng: 77.5759 },
  { name: 'Indiranagar, Bengaluru', lat: 12.9784, lng: 77.6408 },
  { name: 'Basavanagudi, Bengaluru', lat: 12.9447, lng: 77.5718 },
  { name: 'Rajajinagar, Bengaluru', lat: 12.9982, lng: 77.553 },
  { name: 'Shivajinagar, Bengaluru', lat: 12.9857, lng: 77.6057 },
  { name: 'Koramangala, Bengaluru', lat: 12.9352, lng: 77.6245 },
  { name: 'HSR Layout, Bengaluru', lat: 12.9121, lng: 77.6446 },
  { name: 'Whitefield, Bengaluru', lat: 12.9698, lng: 77.75 },
  { name: 'Yelahanka, Bengaluru', lat: 13.1007, lng: 77.5963 },
  { name: 'Vijayanagar, Bengaluru', lat: 12.9719, lng: 77.5326 },
  { name: 'Banashankari, Bengaluru', lat: 12.9255, lng: 77.5468 },
  { name: 'Hebbal, Bengaluru', lat: 13.0354, lng: 77.5988 },
  { name: 'Electronic City, Bengaluru', lat: 12.8452, lng: 77.6602 },
  { name: 'Kengeri, Bengaluru', lat: 12.9077, lng: 77.4848 },
  { name: 'MG Road, Bengaluru', lat: 12.9756, lng: 77.6066 },
  { name: 'Bengaluru', lat: 12.9716, lng: 77.5946 },
  { name: 'Devaraja Market, Mysuru', lat: 12.3085, lng: 76.6524 },
  { name: 'Mysuru', lat: 12.2958, lng: 76.6394 },
  { name: 'Mangaluru', lat: 12.9141, lng: 74.856 },
  { name: 'Hubballi', lat: 15.3647, lng: 75.124 },
  { name: 'Belagavi', lat: 15.8497, lng: 74.4977 },
  { name: 'Tumakuru', lat: 13.3379, lng: 77.1173 },
  { name: 'Shivamogga', lat: 13.9299, lng: 75.5681 },
  { name: 'Chennai', lat: 13.0827, lng: 80.2707 },
  { name: 'Hyderabad', lat: 17.385, lng: 78.4867 },
  { name: 'Mumbai', lat: 19.076, lng: 72.8777 },
  { name: 'Delhi', lat: 28.6139, lng: 77.209 },
];

export function hasValidCoords(coords) {
  return (
    coords &&
    typeof coords.lat === 'number' &&
    typeof coords.lng === 'number' &&
    Number.isFinite(coords.lat) &&
    Number.isFinite(coords.lng) &&
    Math.abs(coords.lat) <= 90 &&
    Math.abs(coords.lng) <= 180
  );
}

export function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function formatDistance(km) {
  if (km == null || !Number.isFinite(km)) return '';
  if (km < 1) return `${Math.max(10, Math.round(km * 1000))} m`;
  return `${km.toFixed(1)} km`;
}

export function getDirectionsUrl(lat, lng) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${lat},${lng}`)}`;
}

export function getOsmPlaceUrl(lat, lng) {
  return `https://www.openstreetmap.org/?mlat=${encodeURIComponent(lat)}&mlon=${encodeURIComponent(lng)}#map=17/${lat}/${lng}`;
}

export function matchKnownLocation(query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return null;
  const exact = KNOWN_LOCATIONS.find((loc) => loc.name.toLowerCase() === q);
  if (exact) return exact;
  return (
    KNOWN_LOCATIONS.find((loc) => q.includes(loc.name.split(',')[0].toLowerCase())) ||
    KNOWN_LOCATIONS.find((loc) => loc.name.toLowerCase().includes(q)) ||
    null
  );
}

export async function geocodeAddress(query) {
  const clean = String(query || '').trim();
  if (!clean) return [];

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&addressdetails=1&q=${encodeURIComponent(clean)}`;
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        return data.map((item) => ({
          label: item.display_name,
          lat: parseFloat(item.lat),
          lng: parseFloat(item.lon),
          city:
            item.address?.city ||
            item.address?.town ||
            item.address?.village ||
            item.address?.state_district ||
            '',
          locality:
            item.address?.suburb ||
            item.address?.neighbourhood ||
            item.address?.quarter ||
            item.address?.road ||
            '',
          source: 'nominatim',
        }));
      }
    }
  } catch {
    // Fall back to local preset matching below
  }

  const preset = matchKnownLocation(clean);
  if (preset) {
    const parts = preset.name.split(',').map((s) => s.trim());
    return [
      {
        label: preset.name,
        lat: preset.lat,
        lng: preset.lng,
        locality: parts.length > 1 ? parts[0] : '',
        city: parts.length > 1 ? parts[1] : parts[0],
        source: 'preset',
      },
    ];
  }
  return [];
}

export async function reverseGeocode(lat, lng) {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}`;
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const data = await res.json();
    const addr = data.address || {};
    const road = [addr.house_number, addr.road, addr.pedestrian, addr.amenity]
      .filter(Boolean)
      .join(' ');
    const locality =
      addr.suburb || addr.neighbourhood || addr.quarter || addr.city_district || '';
    const city = addr.city || addr.town || addr.village || addr.state_district || '';
    return {
      displayName: data.display_name || '',
      address: road || data.display_name?.split(',').slice(0, 2).join(', ') || '',
      locality,
      city,
    };
  } catch {
    return null;
  }
}

function parseTimeToMinutes(token) {
  const m = String(token || '')
    .trim()
    .match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/i);
  if (!m) return null;
  let hours = parseInt(m[1], 10);
  const mins = parseInt(m[2] || '0', 10);
  const meridiem = m[3]?.toLowerCase();
  if (hours > 24 || mins > 59) return null;
  if (meridiem === 'pm' && hours < 12) hours += 12;
  if (meridiem === 'am' && hours === 12) hours = 0;
  return hours * 60 + mins;
}

export function parseOperatingStatus(operatingHours, now = new Date()) {
  const raw = String(operatingHours || '').trim();
  if (!raw) return { isOpen: null, label: 'Hours N/A' };
  if (/24\s*(hours|hrs|x\s*7)/i.test(raw)) {
    return { isOpen: true, label: 'Open 24 Hours' };
  }

  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const segments = raw.split(/[,;&]/).map((s) => s.trim()).filter(Boolean);
  const ranges = [];

  for (const seg of segments) {
    const match = seg.match(
      /(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)\s*[-–to]+\s*(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/i
    );
    if (!match) continue;
    const start = parseTimeToMinutes(match[1]);
    const end = parseTimeToMinutes(match[2]);
    if (start !== null && end !== null) {
      ranges.push({ start, end });
    }
  }

  if (ranges.length === 0) {
    return { isOpen: null, label: 'See Hours' };
  }

  for (const { start, end } of ranges) {
    if (end >= start) {
      if (nowMinutes >= start && nowMinutes <= end) {
        return { isOpen: true, label: 'Open Now' };
      }
    } else {
      // Overnight window
      if (nowMinutes >= start || nowMinutes <= end) {
        return { isOpen: true, label: 'Open Now' };
      }
    }
  }

  return { isOpen: false, label: 'Closed Now' };
}

export function makeFallbackVendorPhoto(name = 'VendorConnect', category = 'Verified Stall') {
  const esc = (s) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  const initials =
    String(name || 'VC')
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('') || 'VC';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0F3D2E"/><stop offset="100%" stop-color="#22684F"/></linearGradient></defs>
    <rect width="640" height="420" fill="url(#g)"/>
    <circle cx="320" cy="172" r="56" fill="#FAF8F2"/>
    <text x="320" y="190" text-anchor="middle" font-family="Arial, sans-serif" font-size="38" font-weight="700" fill="#0F3D2E">${esc(initials)}</text>
    <rect x="150" y="254" width="340" height="36" rx="18" fill="rgba(255,255,255,0.92)"/>
    <text x="320" y="278" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" font-weight="700" fill="#0F3D2E">${esc(category)}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
