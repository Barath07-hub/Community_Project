import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { LocateFixed, MapPin, Search, Sparkles } from 'lucide-react';
import {
  DEFAULT_CENTER,
  geocodeAddress,
  hasValidCoords,
  reverseGeocode,
} from '../utils/geo';

function createDraggablePinIcon() {
  return L.divIcon({
    className: 'vc-leaflet-pin',
    html: `
      <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-92%);">
        <div style="background:#0F3D2E;color:#FFFFFF;padding:4px 9px;border-radius:9999px;font-size:11px;font-weight:700;border:2px solid #FFFFFF;box-shadow:0 6px 16px rgba(15,61,46,0.35);white-space:nowrap;">
          Stall Pin (Drag or Click Map)
        </div>
        <div style="width:12px;height:12px;background:#14533C;border:2px solid #FFFFFF;border-radius:9999px;margin-top:3px;box-shadow:0 2px 6px rgba(0,0,0,0.3);"></div>
      </div>
    `,
    iconSize: [24, 24],
    iconAnchor: [0, 0],
  });
}

export default function MapLocationPicker({
  value,
  onChange,
  addressQuery = '',
  onReverseGeocode = null,
  heightClass = 'h-[280px]',
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);

  const initial = hasValidCoords(value) ? value : DEFAULT_CENTER;
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const [candidates, setCandidates] = useState([]);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [initial.lat, initial.lng],
      zoom: 14,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const marker = L.marker([initial.lat, initial.lng], {
      draggable: true,
      icon: createDraggablePinIcon(),
    }).addTo(map);

    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      onChange?.({
        lat: Number(pos.lat.toFixed(6)),
        lng: Number(pos.lng.toFixed(6)),
      });
    });

    map.on('click', (e) => {
      const { lat, lng } = e.latlng;
      marker.setLatLng([lat, lng]);
      onChange?.({
        lat: Number(lat.toFixed(6)),
        lng: Number(lng.toFixed(6)),
      });
    });

    mapRef.current = map;
    markerRef.current = marker;

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  // Sync external value changes to marker position
  useEffect(() => {
    if (!hasValidCoords(value) || !markerRef.current || !mapRef.current) return;
    const current = markerRef.current.getLatLng();
    if (
      Math.abs(current.lat - value.lat) > 0.00001 ||
      Math.abs(current.lng - value.lng) > 0.00001
    ) {
      markerRef.current.setLatLng([value.lat, value.lng]);
      mapRef.current.panTo([value.lat, value.lng], { animate: true });
    }
  }, [value?.lat, value?.lng]);

  const runSearch = async (queryText) => {
    const q = (queryText || searchQuery || addressQuery).trim();
    if (!q) {
      setStatusMsg('Enter a street, locality, or city name to locate on the map.');
      return;
    }
    setSearching(true);
    setStatusMsg('');
    const results = await geocodeAddress(q);
    setSearching(false);

    if (!results.length) {
      setStatusMsg('No exact match found. Try a broader locality or click directly on the map.');
      setCandidates([]);
      return;
    }

    setCandidates(results.slice(0, 4));
    const best = results[0];
    selectCandidate(best);
  };

  const selectCandidate = (item) => {
    const coords = {
      lat: Number(item.lat.toFixed(6)),
      lng: Number(item.lng.toFixed(6)),
    };
    onChange?.(coords);
    if (mapRef.current && markerRef.current) {
      markerRef.current.setLatLng([coords.lat, coords.lng]);
      mapRef.current.flyTo([coords.lat, coords.lng], 15, { duration: 0.5 });
    }
    setStatusMsg(`Pinned: ${item.label}`);
  };

  const detectGps = () => {
    if (!navigator.geolocation) {
      setStatusMsg('Geolocation is not supported in this browser.');
      return;
    }
    setLocating(true);
    setStatusMsg('');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const coords = {
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        };
        onChange?.(coords);
        if (mapRef.current && markerRef.current) {
          markerRef.current.setLatLng([coords.lat, coords.lng]);
          mapRef.current.flyTo([coords.lat, coords.lng], 16, { duration: 0.6 });
        }
        if (onReverseGeocode) {
          const rev = await reverseGeocode(coords.lat, coords.lng);
          if (rev) {
            onReverseGeocode(rev);
            setStatusMsg(`GPS detected & address matched: ${rev.locality || rev.city || 'Location set'}`);
          } else {
            setStatusMsg('GPS coordinates detected. You can adjust the pin by dragging it.');
          }
        } else {
          setStatusMsg('GPS coordinates detected.');
        }
        setLocating(false);
      },
      () => {
        setStatusMsg('Unable to access GPS. Click on the map or search your locality.');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const currentLat = hasValidCoords(value) ? value.lat : initial.lat;
  const currentLng = hasValidCoords(value) ? value.lng : initial.lng;

  return (
    <div className="rounded-2xl border border-[#D5CAB2] bg-[#FAF7F0] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold text-[#0F3D2E]">
          <MapPin className="w-4 h-4 text-[#14533C]" />
          <span>Pin Your Exact Stall Location on Map</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {addressQuery.trim() && (
            <button
              type="button"
              onClick={() => runSearch(addressQuery)}
              disabled={searching}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E7F5EE] text-[#0F5132] text-xs font-bold hover:bg-[#D4EDE0] disabled:opacity-60"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Locate Entered Address
            </button>
          )}
          <button
            type="button"
            onClick={detectGps}
            disabled={locating}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F3D2E] text-white text-xs font-bold hover:bg-[#14533C] disabled:opacity-60"
          >
            <LocateFixed className="w-3.5 h-3.5 text-[#A7F3D0]" />
            {locating ? 'Detecting GPS...' : 'Use My GPS'}
          </button>
        </div>
      </div>

      {/* Map Search Input */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                runSearch();
              }
            }}
            placeholder="Search street, landmark, or area (e.g., Malleshwaram, Bengaluru)"
            className="vc-input pl-9 py-2 text-xs"
          />
        </div>
        <button
          type="button"
          onClick={() => runSearch()}
          disabled={searching}
          className="px-4 py-2 rounded-xl text-xs font-bold vc-btn-cream shrink-0"
        >
          {searching ? 'Searching...' : 'Find'}
        </button>
      </div>

      {candidates.length > 1 && (
        <div className="flex flex-wrap gap-1.5">
          {candidates.map((c, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => selectCandidate(c)}
              className="text-[11px] px-2.5 py-1 rounded-lg bg-white border border-[#E6DCC7] text-[#0F3D2E] hover:border-[#14533C] truncate max-w-[260px]"
              title={c.label}
            >
              {c.label}
            </button>
          ))}
        </div>
      )}

      {/* Map Container */}
      <div className={`relative w-full ${heightClass} rounded-xl overflow-hidden border border-[#D5CAB2]`}>
        <div ref={containerRef} className="w-full h-full" />
      </div>

      {/* Status & Coordinate Readout */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
        <span className="truncate max-w-md">
          {statusMsg || 'Click anywhere on the map or drag the pin to adjust stall coordinates.'}
        </span>
        <span className="font-mono font-bold text-[#0F3D2E] bg-white px-2.5 py-1 rounded-md border border-[#E6DCC7]">
          Lat: {Number(currentLat).toFixed(5)} • Lng: {Number(currentLng).toFixed(5)}
        </span>
      </div>
    </div>
  );
}
