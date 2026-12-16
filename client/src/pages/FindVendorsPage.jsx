import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Filter,
  LayoutGrid,
  Map as MapIcon,
  Columns2,
  RotateCcw,
  LocateFixed,
  Clock,
  ArrowUpDown,
} from 'lucide-react';
import { api } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { VENDOR_CATEGORIES, translateCategory } from '../i18n/translations';
import VendorCard from '../components/VendorCard';
import LocationMap from '../components/LocationMap';
import { hasValidCoords, haversineKm, parseOperatingStatus } from '../utils/geo';

export default function FindVendorsPage() {
  const { lang, t } = useLanguage();
  const { addToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const mapSectionRef = useRef(null);

  const [allVendors, setAllVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [location, setLocation] = useState(searchParams.get('location') || 'All');
  const [openOnly, setOpenOnly] = useState(searchParams.get('openOnly') === 'true');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'featured');
  const [viewMode, setViewMode] = useState(searchParams.get('view') || 'grid'); // 'grid' | 'split' | 'map'

  const [userLocation, setUserLocation] = useState(null);
  const [radiusKm, setRadiusKm] = useState('all'); // 'all' | '2' | '5' | '10' | '25'
  const [locating, setLocating] = useState(false);
  const [selectedMapVendorId, setSelectedMapVendorId] = useState(null);

  const fetchVendors = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const res = await api.getPublicVendors();
      setAllVendors(res.vendors || []);
    } catch (err) {
      setAllVendors([]);
      setLoadError(err.message || 'Unable to reach the VendorConnect backend server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendors();
  }, []);

  // Trigger Near Me automatically if navigated with ?nearMe=1
  useEffect(() => {
    if (searchParams.get('nearMe') === '1' && !userLocation) {
      detectUserLocation();
    }
  }, []);

  // Sync URL query params cleanly
  useEffect(() => {
    const next = new URLSearchParams();
    if (search.trim()) next.set('search', search.trim());
    if (category !== 'All') next.set('category', category);
    if (location !== 'All') next.set('location', location);
    if (openOnly) next.set('openOnly', 'true');
    if (sortBy !== 'featured') next.set('sort', sortBy);
    if (viewMode !== 'grid') next.set('view', viewMode);
    setSearchParams(next, { replace: true });
  }, [search, category, location, openOnly, sortBy, viewMode]);

  const detectUserLocation = () => {
    if (!navigator.geolocation) {
      addToast('Geolocation is not supported in your browser.', 'error');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        };
        setUserLocation(coords);
        setSortBy('nearest');
        setLocating(false);
        addToast('Location detected! Vendors sorted by distance from you.');
      },
      () => {
        setLocating(false);
        addToast('Unable to access your GPS location. Please allow location permission.', 'error');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const locations = useMemo(() => {
    const set = new Set();
    allVendors.forEach((v) => {
      if (v.locality && v.city) set.add(`${v.locality}, ${v.city}`);
      if (v.city) set.add(v.city);
    });
    return Array.from(set).sort();
  }, [allVendors]);

  const enrichedVendors = useMemo(() => {
    return allVendors.map((v) => {
      const distanceKm =
        userLocation && hasValidCoords(v.coordinates)
          ? haversineKm(userLocation.lat, userLocation.lng, v.coordinates.lat, v.coordinates.lng)
          : null;
      const openInfo = parseOperatingStatus(v.operatingHours);
      return {
        ...v,
        _distanceKm: distanceKm,
        _isOpen: openInfo.isOpen,
      };
    });
  }, [allVendors, userLocation]);

  const filteredVendors = useMemo(() => {
    const q = search.trim().toLowerCase();
    const maxKm = radiusKm === 'all' ? null : Number(radiusKm);

    const list = enrichedVendors.filter((v) => {
      if (category !== 'All' && v.category !== category) return false;
      if (location !== 'All') {
        const fullLoc = `${v.locality}, ${v.city}`;
        if (fullLoc !== location && v.city !== location) return false;
      }
      if (openOnly && v._isOpen !== true) return false;
      if (maxKm && userLocation && v._distanceKm != null && v._distanceKm > maxKm) {
        return false;
      }
      if (q) {
        const hay = `${v.fullName} ${v.businessName} ${v.category} ${v.description} ${v.locality} ${v.city} ${v.address}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'nearest' && userLocation) {
      sorted.sort((a, b) => (a._distanceKm ?? 99999) - (b._distanceKm ?? 99999));
    } else if (sortBy === 'rating') {
      sorted.sort((a, b) => (b.ratingAvg || 0) - (a.ratingAvg || 0) || (b.reviewCount || 0) - (a.reviewCount || 0));
    } else if (sortBy === 'name') {
      sorted.sort((a, b) => a.businessName.localeCompare(b.businessName));
    } else {
      sorted.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    }
    return sorted;
  }, [enrichedVendors, search, category, location, openOnly, radiusKm, userLocation, sortBy]);

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setLocation('All');
    setOpenOnly(false);
    setRadiusKm('all');
    setSortBy('featured');
    setUserLocation(null);
    setSelectedMapVendorId(null);
  };

  const handleLocateOnMap = (vendor) => {
    setSelectedMapVendorId(vendor.vendorId);
    if (viewMode === 'grid') {
      mapSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div className="py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-[#E7F5EE] text-[#0F5132] text-xs font-bold mb-2">
              {t.directory.badge}
            </span>
            <h1 className="text-3xl font-extrabold text-[#0F3D2E]">{t.directory.title}</h1>
            <p className="text-sm sm:text-base text-slate-600 mt-1.5 max-w-2xl">
              {t.directory.subtitle}
            </p>
          </div>

          <div className="inline-flex rounded-xl bg-[#F3EDE0] p-1 border border-[#E6DCC7] self-start">
            <button
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-colors ${
                viewMode === 'grid' ? 'bg-[#0F3D2E] text-white' : 'text-[#0F3D2E] hover:bg-white/60'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              {t.directory.listView}
            </button>
            <button
              onClick={() => setViewMode('split')}
              className={`hidden lg:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-colors ${
                viewMode === 'split' ? 'bg-[#0F3D2E] text-white' : 'text-[#0F3D2E] hover:bg-white/60'
              }`}
            >
              <Columns2 className="w-4 h-4" />
              {t.directory.splitView}
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-colors ${
                viewMode === 'map' ? 'bg-[#0F3D2E] text-white' : 'text-[#0F3D2E] hover:bg-white/60'
              }`}
            >
              <MapIcon className="w-4 h-4" />
              {t.directory.mapView}
            </button>
          </div>
        </div>

        {/* Search & Filters Bar */}
        <div className="vc-card p-4 sm:p-5 space-y-3.5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.directory.searchPlaceholder}
                className="vc-input pl-10"
              />
            </div>

            <div className="md:col-span-3 relative">
              <Filter className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="vc-input pl-10"
                aria-label="Filter by business category"
              >
                <option value="All">{t.directory.allCategories}</option>
                {VENDOR_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {translateCategory(c, lang)}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="vc-input"
                aria-label="Filter by location"
              >
                <option value="All">{t.directory.allLocations}</option>
                {locations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-1 flex">
              <button
                onClick={resetFilters}
                className="w-full inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-bold vc-btn-cream"
                title="Reset Filters"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Secondary Functional Controls: Near Me, Radius, Open Now, Sort */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#F3EDE0]">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={detectUserLocation}
                disabled={locating}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                  userLocation
                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                    : 'vc-btn-cream'
                }`}
              >
                <LocateFixed className="w-3.5 h-3.5" />
                {locating ? 'Locating...' : userLocation ? t.directory.nearMeActive : t.directory.nearMe}
              </button>

              {userLocation && (
                <select
                  value={radiusKm}
                  onChange={(e) => setRadiusKm(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-[#D5CAB2] bg-white text-xs font-bold text-[#0F3D2E]"
                  aria-label="Radius filter"
                >
                  <option value="all">Any Distance</option>
                  <option value="2">Within 2 km</option>
                  <option value="5">Within 5 km</option>
                  <option value="10">Within 10 km</option>
                  <option value="25">Within 25 km</option>
                </select>
              )}

              <button
                type="button"
                onClick={() => setOpenOnly((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                  openOnly
                    ? 'bg-[#E7F5EE] text-[#0F5132] border-[#9BD3B5]'
                    : 'bg-white text-slate-700 border-[#D5CAB2] hover:bg-[#FAF7F0]'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                {t.directory.openNowOnly}
              </button>
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span>
                {t.directory.showing} <strong className="text-[#0F3D2E]">{filteredVendors.length}</strong>{' '}
                {t.directory.approvedLabel}{' '}
                {filteredVendors.length === 1 ? t.directory.vendorWord : t.directory.vendorsWord}
              </span>
              <div className="inline-flex items-center gap-1.5">
                <ArrowUpDown className="w-3.5 h-3.5 text-[#14533C]" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-2.5 py-1 rounded-lg border border-[#D5CAB2] bg-white text-xs font-bold text-[#0F3D2E]"
                  aria-label="Sort vendors"
                >
                  <option value="featured">{t.directory.sortFeatured}</option>
                  {userLocation && <option value="nearest">{t.directory.sortNearest}</option>}
                  <option value="rating">{t.directory.sortRating}</option>
                  <option value="name">{t.directory.sortName}</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="py-16 flex justify-center">
            <div className="w-8 h-8 border-4 border-[#0F3D2E] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : loadError ? (
          <div className="vc-card p-10 text-center space-y-3">
            <p className="text-base font-bold text-[#991B1B]">Unable to load vendors right now</p>
            <p className="text-xs text-slate-600">{loadError}</p>
            <button
              onClick={fetchVendors}
              className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold vc-btn-primary"
            >
              Retry Connection
            </button>
          </div>
        ) : filteredVendors.length === 0 ? (
          <div className="space-y-6">
            <div className="vc-card p-10 text-center">
              <p className="text-base font-bold text-[#0F3D2E] mb-2">{t.directory.noResults}</p>
              <button
                onClick={resetFilters}
                className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold vc-btn-primary"
              >
                {t.directory.resetFilters}
              </button>
            </div>
            {(viewMode === 'map' || viewMode === 'split') && (
              <LocationMap
                vendors={[]}
                userLocation={userLocation}
                onUserLocationChange={(loc) => {
                  setUserLocation(loc);
                  setSortBy('nearest');
                }}
                radiusKm={radiusKm === 'all' ? null : Number(radiusKm)}
                heightClass="h-[420px]"
              />
            )}
          </div>
        ) : viewMode === 'map' ? (
          <LocationMap
            vendors={filteredVendors}
            selectedId={selectedMapVendorId}
            onSelectVendor={(v) => setSelectedMapVendorId(v.vendorId)}
            userLocation={userLocation}
            onUserLocationChange={(loc) => {
              setUserLocation(loc);
              setSortBy('nearest');
            }}
            radiusKm={radiusKm === 'all' ? null : Number(radiusKm)}
            heightClass="h-[460px] sm:h-[560px]"
          />
        ) : viewMode === 'split' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 grid grid-cols-1 gap-4 max-h-[680px] overflow-y-auto pr-1">
              {filteredVendors.map((v) => (
                <VendorCard
                  key={v.vendorId}
                  vendor={v}
                  distanceKm={v._distanceKm}
                  onLocateOnMap={handleLocateOnMap}
                />
              ))}
            </div>
            <div className="lg:col-span-7 sticky top-24">
              <LocationMap
                vendors={filteredVendors}
                selectedId={selectedMapVendorId}
                onSelectVendor={(v) => setSelectedMapVendorId(v.vendorId)}
                userLocation={userLocation}
                onUserLocationChange={(loc) => {
                  setUserLocation(loc);
                  setSortBy('nearest');
                }}
                radiusKm={radiusKm === 'all' ? null : Number(radiusKm)}
                heightClass="h-[480px] sm:h-[580px]"
              />
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredVendors.map((v) => (
                <VendorCard
                  key={v.vendorId}
                  vendor={v}
                  distanceKm={v._distanceKm}
                  onLocateOnMap={handleLocateOnMap}
                />
              ))}
            </div>
            <div className="pt-4" ref={mapSectionRef}>
              <LocationMap
                vendors={filteredVendors}
                selectedId={selectedMapVendorId}
                onSelectVendor={(v) => setSelectedMapVendorId(v.vendorId)}
                userLocation={userLocation}
                onUserLocationChange={(loc) => {
                  setUserLocation(loc);
                  setSortBy('nearest');
                }}
                radiusKm={radiusKm === 'all' ? null : Number(radiusKm)}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
