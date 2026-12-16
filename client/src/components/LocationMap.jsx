import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import L from 'leaflet';
import {
  MapPin,
  Clock,
  Phone,
  Navigation,
  ArrowRight,
  LocateFixed,
  Maximize2,
  Minimize2,
  Layers,
  Crosshair,
  ExternalLink,
  Copy,
  Check,
  Star,
} from 'lucide-react';
import {
  DEFAULT_CENTER,
  formatDistance,
  getDirectionsUrl,
  getOsmPlaceUrl,
  hasValidCoords,
  haversineKm,
  makeFallbackVendorPhoto,
  parseOperatingStatus,
} from '../utils/geo';
import { useLanguage } from '../context/LanguageContext';
import { translateCategory } from '../i18n/translations';

const TILE_LAYERS = {
  streets: {
    label: 'Street Map',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19,
  },
  satellite: {
    label: 'Satellite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri',
    maxZoom: 18,
  },
};

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getPinColors(vendor, isSelected, showStatusColors) {
  if (showStatusColors) {
    if (vendor.status === 'Pending') {
      return isSelected
        ? { bg: '#B45309', text: '#FFFFFF', border: '#FFFFFF', ring: 'rgba(180,83,9,0.35)' }
        : { bg: '#FEF5DC', text: '#92400E', border: '#D97706', ring: 'transparent' };
    }
    if (vendor.status === 'Rejected') {
      return isSelected
        ? { bg: '#991B1B', text: '#FFFFFF', border: '#FFFFFF', ring: 'rgba(153,27,27,0.35)' }
        : { bg: '#FEECEB', text: '#991B1B', border: '#DC2626', ring: 'transparent' };
    }
  }
  return isSelected
    ? { bg: '#0F3D2E', text: '#FFFFFF', border: '#FFFFFF', ring: 'rgba(20,83,60,0.35)' }
    : { bg: '#FFFFFF', text: '#0F3D2E', border: '#14533C', ring: 'transparent' };
}

function createPinIcon(vendor, isSelected, showStatusColors, distanceLabel) {
  const { bg, text, border, ring } = getPinColors(vendor, isSelected, showStatusColors);
  const labelText = escapeHtml(vendor.locality || vendor.businessName);
  const distHtml = distanceLabel
    ? `<span style="opacity:0.8;font-weight:600;margin-left:4px;">• ${escapeHtml(distanceLabel)}</span>`
    : '';
  const scale = isSelected ? 'transform: scale(1.08);' : '';

  return L.divIcon({
    className: 'vc-leaflet-pin',
    html: `
      <div style="display:inline-flex;align-items:center;gap:5px;padding:5px 10px;border-radius:9999px;background:${bg};color:${text};border:2px solid ${border};box-shadow:0 4px 14px rgba(15,61,46,0.25), 0 0 0 4px ${ring};font-size:11px;font-weight:700;white-space:nowrap;cursor:pointer;${scale}">
        <span style="width:7px;height:7px;border-radius:9999px;background:${isSelected ? '#A7F3D0' : '#14533C'};display:inline-block;flex-shrink:0;"></span>
        <span>${labelText}</span>
        ${distHtml}
      </div>
    `,
    iconSize: [140, 30],
    iconAnchor: [70, 15],
  });
}

export default function LocationMap({
  vendors = [],
  selectedId = null,
  onSelectVendor = null,
  userLocation = null,
  onUserLocationChange = null,
  radiusKm = null,
  showStatusColors = false,
  actionLabel = null,
  onVendorAction = null,
  title = null,
  heightClass = 'h-[400px] sm:h-[470px]',
}) {
  const { lang, t } = useLanguage();
  const displayTitle = title || t.map.title;
  const displayActionLabel = actionLabel || t.map.openProfile;
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const tileLayerRef = useRef(null);
  const markersLayerRef = useRef(null);
  const userLayerRef = useRef(null);

  const [activeVendorId, setActiveVendorId] = useState(
    () => selectedId || vendors[0]?.vendorId || null
  );
  const [tileMode, setTileMode] = useState('streets');
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState('');
  const [localUserLocation, setLocalUserLocation] = useState(userLocation);
  const [expanded, setExpanded] = useState(false);
  const [copiedCoords, setCopiedCoords] = useState(false);

  useEffect(() => {
    if (userLocation !== undefined) {
      setLocalUserLocation(userLocation);
    }
  }, [userLocation]);

  useEffect(() => {
    if (selectedId) {
      setActiveVendorId(selectedId);
    }
  }, [selectedId]);

  const effectiveUserLoc = userLocation ?? localUserLocation;

  const current = useMemo(() => {
    if (!vendors.length) return null;
    return vendors.find((v) => v.vendorId === activeVendorId) || vendors[0];
  }, [vendors, activeVendorId]);

  const currentDistanceKm = useMemo(() => {
    if (!current || !effectiveUserLoc || !hasValidCoords(current.coordinates)) return null;
    return haversineKm(
      effectiveUserLoc.lat,
      effectiveUserLoc.lng,
      current.coordinates.lat,
      current.coordinates.lng
    );
  }, [current, effectiveUserLoc]);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const firstValid = vendors.find((v) => hasValidCoords(v.coordinates));
    const initialCenter = firstValid
      ? [firstValid.coordinates.lat, firstValid.coordinates.lng]
      : [DEFAULT_CENTER.lat, DEFAULT_CENTER.lng];

    const map = L.map(mapContainerRef.current, {
      center: initialCenter,
      zoom: vendors.length === 1 ? 15 : 12,
      zoomControl: false,
      scrollWheelZoom: true,
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);
    L.control.scale({ position: 'bottomleft', imperial: false }).addTo(map);

    const layerConf = TILE_LAYERS[tileMode];
    tileLayerRef.current = L.tileLayer(layerConf.url, {
      attribution: layerConf.attribution,
      maxZoom: layerConf.maxZoom,
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    userLayerRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      tileLayerRef.current = null;
      markersLayerRef.current = null;
      userLayerRef.current = null;
    };
  }, []);

  // Switch tile layer when tileMode changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }
    const conf = TILE_LAYERS[tileMode] || TILE_LAYERS.streets;
    tileLayerRef.current = L.tileLayer(conf.url, {
      attribution: conf.attribution,
      maxZoom: conf.maxZoom,
    }).addTo(map);
  }, [tileMode]);

  // Invalidate map size when expanded toggles
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    const timer = setTimeout(() => map.invalidateSize(), 180);
    return () => clearTimeout(timer);
  }, [expanded]);

  // Render vendor pins and fit bounds when vendor list changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    const bounds = [];

    vendors.forEach((v) => {
      if (!hasValidCoords(v.coordinates)) return;
      const { lat, lng } = v.coordinates;
      bounds.push([lat, lng]);

      const isSelected = current?.vendorId === v.vendorId;
      const distKm = effectiveUserLoc
        ? haversineKm(effectiveUserLoc.lat, effectiveUserLoc.lng, lat, lng)
        : null;
      const distLabel = distKm != null ? formatDistance(distKm) : '';
      const openInfo = parseOperatingStatus(v.operatingHours);

      const marker = L.marker([lat, lng], {
        icon: createPinIcon(v, isSelected, showStatusColors, distLabel),
        zIndexOffset: isSelected ? 600 : 100,
      });

      const popupHtml = `
        <div style="min-width:210px;max-width:260px;">
          <div style="font-size:10px;font-weight:700;color:#14533C;text-transform:uppercase;letter-spacing:0.04em;">
            ${escapeHtml(v.category)}
          </div>
          <div style="font-size:14px;font-weight:800;color:#0F3D2E;margin-top:2px;">
            ${escapeHtml(v.businessName)}
          </div>
          <div style="font-size:11px;color:#475569;margin-top:2px;">
            ${escapeHtml(v.address)}, ${escapeHtml(v.locality)}
          </div>
          <div style="display:flex;align-items:center;gap:8px;margin-top:6px;font-size:11px;">
            <span style="padding:2px 7px;border-radius:9999px;font-weight:700;background:${
              openInfo.isOpen === true ? '#E7F5EE' : openInfo.isOpen === false ? '#FEECEB' : '#F3EDE0'
            };color:${
              openInfo.isOpen === true ? '#0F5132' : openInfo.isOpen === false ? '#991B1B' : '#0F3D2E'
            };">
              ${escapeHtml(openInfo.label)}
            </span>
            ${
              distLabel
                ? `<span style="font-weight:700;color:#1D4ED8;">${escapeHtml(distLabel)} away</span>`
                : ''
            }
          </div>
          <div style="margin-top:8px;display:flex;gap:8px;align-items:center;">
            <a href="${escapeHtml(getDirectionsUrl(lat, lng))}" target="_blank" rel="noopener noreferrer"
               style="font-size:11px;font-weight:700;color:#14533C;text-decoration:underline;">
              Directions ↗
            </a>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml);
      marker.on('click', () => {
        setActiveVendorId(v.vendorId);
        onSelectVendor?.(v);
      });

      marker.addTo(layer);
    });

    if (effectiveUserLoc) {
      bounds.push([effectiveUserLoc.lat, effectiveUserLoc.lng]);
    }

    if (bounds.length === 1) {
      map.setView(bounds[0], 15, { animate: true });
    } else if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [45, 45], maxZoom: 14 });
    }
  }, [vendors, current?.vendorId, effectiveUserLoc, showStatusColors]);

  // Render user GPS marker + optional radius circle
  useEffect(() => {
    const layer = userLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    if (!effectiveUserLoc) return;

    const userMarker = L.marker([effectiveUserLoc.lat, effectiveUserLoc.lng], {
      icon: L.divIcon({
        className: 'vc-leaflet-pin',
        html: '<div class="vc-user-pulse" title="Your Location"></div>',
        iconSize: [18, 18],
        iconAnchor: [9, 9],
      }),
      zIndexOffset: 900,
    }).bindTooltip('Your Current Location', { direction: 'top' });

    userMarker.addTo(layer);

    if (radiusKm && Number(radiusKm) > 0) {
      L.circle([effectiveUserLoc.lat, effectiveUserLoc.lng], {
        radius: Number(radiusKm) * 1000,
        color: '#2563EB',
        weight: 1.5,
        fillColor: '#3B82F6',
        fillOpacity: 0.08,
        dashArray: '6 6',
      }).addTo(layer);
    }
  }, [effectiveUserLoc, radiusKm]);

  const focusVendor = (vendor) => {
    setActiveVendorId(vendor.vendorId);
    onSelectVendor?.(vendor);
    const map = mapInstanceRef.current;
    if (map && hasValidCoords(vendor.coordinates)) {
      map.flyTo([vendor.coordinates.lat, vendor.coordinates.lng], 15, { duration: 0.6 });
    }
  };

  const fitAllVendors = () => {
    const map = mapInstanceRef.current;
    if (!map) return;
    const pts = vendors
      .filter((v) => hasValidCoords(v.coordinates))
      .map((v) => [v.coordinates.lat, v.coordinates.lng]);
    if (effectiveUserLoc) pts.push([effectiveUserLoc.lat, effectiveUserLoc.lng]);
    if (pts.length === 1) {
      map.flyTo(pts[0], 15, { duration: 0.5 });
    } else if (pts.length > 1) {
      map.fitBounds(pts, { padding: [45, 45], maxZoom: 14 });
    }
  };

  const detectMyLocation = () => {
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported by your browser.');
      return;
    }
    setLocating(true);
    setGeoError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next = {
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        };
        setLocalUserLocation(next);
        onUserLocationChange?.(next);
        setLocating(false);
        mapInstanceRef.current?.flyTo([next.lat, next.lng], 13, { duration: 0.6 });
      },
      () => {
        setGeoError('Location permission denied or unavailable.');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleCopyCoords = async () => {
    if (!current || !hasValidCoords(current.coordinates)) return;
    const txt = `${current.coordinates.lat}, ${current.coordinates.lng}`;
    try {
      await navigator.clipboard.writeText(txt);
      setCopiedCoords(true);
      setTimeout(() => setCopiedCoords(false), 2000);
    } catch {
      // ignore clipboard restriction
    }
  };

  const openStatus = current ? parseOperatingStatus(current.operatingHours) : null;
  const openStatusLabel = openStatus
    ? openStatus.isOpen === true
      ? t.directory.openNow
      : openStatus.isOpen === false
      ? t.directory.closedNow
      : openStatus.label
    : '';

  return (
    <div
      className={`vc-card overflow-hidden ${
        expanded ? 'fixed inset-3 z-50 flex flex-col shadow-2xl' : ''
      }`}
    >
      {/* Top Toolbar */}
      <div className="px-4 sm:px-5 py-3 bg-[#0F3D2E] text-white flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <Navigation className="w-4 h-4 text-[#A7F3D0]" />
          <h3 className="text-sm font-bold">{displayTitle}</h3>
          <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-white/15 text-[11px] font-semibold text-[#D9F99D]">
            {vendors.length} {vendors.length === 1 ? t.map.stallSingle : t.map.stallsPlural}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={detectMyLocation}
            disabled={locating}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold transition-colors disabled:opacity-60"
            title="Center map on your GPS location and calculate distances"
          >
            <LocateFixed className="w-3.5 h-3.5 text-[#A7F3D0]" />
            <span>{locating ? t.map.locating : effectiveUserLoc ? t.map.updateGps : t.map.nearMe}</span>
          </button>

          {vendors.length > 1 && (
            <button
              type="button"
              onClick={fitAllVendors}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold transition-colors"
              title="Fit all stalls in view"
            >
              <Crosshair className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.map.fitAll}</span>
            </button>
          )}

          <div className="inline-flex items-center gap-1 bg-black/20 rounded-lg p-0.5 border border-white/15">
            <Layers className="w-3.5 h-3.5 ml-1.5 text-[#A7F3D0]" />
            {Object.entries(TILE_LAYERS).map(([key, cfg]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTileMode(key)}
                className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                  tileMode === key ? 'bg-white text-[#0F3D2E]' : 'text-[#D5E5DD] hover:text-white'
                }`}
              >
                {key === 'streets' ? t.map.streets : key === 'satellite' ? t.map.satellite : cfg.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 transition-colors"
            title={expanded ? 'Exit Fullscreen Map' : 'Expand Map'}
            aria-label={expanded ? 'Exit Fullscreen Map' : 'Expand Map'}
          >
            {expanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {geoError && (
        <div className="px-4 py-2 bg-[#FEF5DC] border-b border-[#F3D88B] text-xs text-[#854D0E] font-medium">
          {geoError}
        </div>
      )}

      {/* Main Split Body */}
      <div className={`grid grid-cols-1 lg:grid-cols-3 ${expanded ? 'flex-1 min-h-0' : ''}`}>
        {/* Interactive Leaflet Map Canvas */}
        <div
          className={`lg:col-span-2 relative ${
            expanded ? 'h-full min-h-[320px]' : heightClass
          } border-b lg:border-b-0 lg:border-r border-[#E6DCC7] bg-[#EFE9DA]`}
        >
          <div ref={mapContainerRef} className="w-full h-full" />

          {showStatusColors && (
            <div className="absolute top-3 left-3 z-[400] bg-white/95 backdrop-blur-sm border border-[#E6DCC7] rounded-xl px-3 py-1.5 text-[11px] font-semibold flex items-center gap-3 shadow-sm">
              <span className="inline-flex items-center gap-1 text-[#0F3D2E]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#14533C]" /> Approved
              </span>
              <span className="inline-flex items-center gap-1 text-[#92400E]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#D97706]" /> Pending
              </span>
              <span className="inline-flex items-center gap-1 text-[#991B1B]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#DC2626]" /> Rejected
              </span>
            </div>
          )}
        </div>

        {/* Selected Vendor Map Drawer */}
        <div className="p-5 bg-white flex flex-col justify-between overflow-y-auto max-h-[540px]">
          {current ? (
            <div className="space-y-3">
              {/* Quick Stall Switcher when multiple vendors plotted */}
              {vendors.length > 1 && (
                <div className="flex gap-1.5 overflow-x-auto pb-2 border-b border-[#F3EDE0]">
                  {vendors.map((v) => {
                    const active = v.vendorId === current.vendorId;
                    return (
                      <button
                        key={v.vendorId}
                        type="button"
                        onClick={() => focusVendor(v)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap border transition-colors ${
                          active
                            ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]'
                            : 'bg-[#FAF7F0] text-[#0F3D2E] border-[#E6DCC7] hover:bg-[#EFE7D6]'
                        }`}
                      >
                        {v.locality}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-block px-2.5 py-1 rounded-md text-xs font-semibold bg-[#F3EDE0] text-[#0F3D2E]">
                  {translateCategory(current.category, lang)}
                </span>
                {openStatus && (
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      openStatus.isOpen === true
                        ? 'bg-[#E7F5EE] text-[#0F5132]'
                        : openStatus.isOpen === false
                        ? 'bg-[#FEECEB] text-[#991B1B]'
                        : 'bg-[#F3EDE0] text-[#0F3D2E]'
                    }`}
                  >
                    {openStatusLabel}
                  </span>
                )}
              </div>

              <div>
                <h4 className="text-lg font-bold text-[#0F3D2E] leading-snug">
                  {current.businessName}
                </h4>
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#52695F] mt-0.5">
                  <span>
                    {current.fullName} • {current.vendorId}
                  </span>
                  {current.reviewCount > 0 && (
                    <span className="inline-flex items-center gap-1 text-[#B47B1B] font-bold">
                      <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                      {current.ratingAvg} ({current.reviewCount})
                    </span>
                  )}
                </div>
              </div>

              <img
                src={current.photoUrl || makeFallbackVendorPhoto(current.businessName, current.category)}
                alt={current.businessName}
                className="w-full h-32 object-cover rounded-xl border border-[#E6DCC7]"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = makeFallbackVendorPhoto(current.businessName, current.category);
                }}
              />

              <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                {current.description}
              </p>

              <div className="space-y-2 text-xs text-slate-700 bg-[#FAF7F0] p-3 rounded-xl border border-[#E6DCC7]">
                <div className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#14533C] shrink-0 mt-0.5" />
                  <span>
                    {current.address}, {current.locality}, {current.city}
                    {currentDistanceKm != null && (
                      <strong className="ml-1.5 text-blue-700">
                        ({formatDistance(currentDistanceKm)} {t.map.away})
                      </strong>
                    )}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-[#14533C] shrink-0" />
                  <span>{current.operatingHours}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-[#14533C] shrink-0" />
                  <a href={`tel:+91${current.mobile}`} className="font-bold text-[#14533C] hover:underline">
                    +91 {current.mobile}
                  </a>
                </div>
                {hasValidCoords(current.coordinates) && (
                  <div className="flex items-center justify-between pt-1.5 border-t border-[#E6DCC7] text-[11px] text-slate-500">
                    <span className="font-mono">
                      {current.coordinates.lat.toFixed(4)}, {current.coordinates.lng.toFixed(4)}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyCoords}
                      className="inline-flex items-center gap-1 font-bold text-[#0F3D2E] hover:underline"
                    >
                      {copiedCoords ? (
                        <>
                          <Check className="w-3 h-3 text-[#0F5132]" /> {t.map.copied}
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" /> {t.map.copyGps}
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500">No vendors available to display on the map.</p>
          )}

          {current && (
            <div className="mt-4 space-y-2">
              {hasValidCoords(current.coordinates) && (
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={getDirectionsUrl(current.coordinates.lat, current.coordinates.lng)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold vc-btn-cream"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    {t.map.directions}
                  </a>
                  <a
                    href={getOsmPlaceUrl(current.coordinates.lat, current.coordinates.lng)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold vc-btn-cream"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    {t.map.osm}
                  </a>
                </div>
              )}

              {onVendorAction ? (
                <button
                  type="button"
                  onClick={() => onVendorAction(current)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold vc-btn-primary"
                >
                  {displayActionLabel}
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <Link
                  to={`/vendors/${current.vendorId}`}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold vc-btn-primary"
                >
                  {displayActionLabel}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
