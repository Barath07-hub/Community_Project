import React from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Clock,
  Phone,
  BadgeCheck,
  ArrowRight,
  Star,
  Navigation,
  LocateFixed,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { translateCategory } from '../i18n/translations';
import {
  formatDistance,
  getDirectionsUrl,
  hasValidCoords,
  makeFallbackVendorPhoto,
  parseOperatingStatus,
} from '../utils/geo';

export default function VendorCard({ vendor, distanceKm = null, onLocateOnMap = null }) {
  const { lang, t } = useLanguage();
  const openInfo = parseOperatingStatus(vendor.operatingHours);
  const openLabel =
    openInfo.isOpen === true
      ? t.directory.openNow
      : openInfo.isOpen === false
      ? t.directory.closedNow
      : openInfo.label;

  return (
    <article className="vc-card vc-card-hover overflow-hidden flex flex-col h-full">
      <div className="relative h-44 bg-[#F3EDE0] overflow-hidden">
        <img
          src={vendor.photoUrl || makeFallbackVendorPhoto(vendor.businessName, vendor.category)}
          alt={vendor.businessName}
          className="w-full h-full object-cover"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = makeFallbackVendorPhoto(vendor.businessName, vendor.category);
          }}
        />
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-white/95 text-[#0F3D2E] shadow-sm">
            <BadgeCheck className="w-3.5 h-3.5 text-[#14533C]" />
            {t.directory.verifiedBadge}
          </span>
          {openInfo.isOpen !== null && (
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold shadow-sm ${
                openInfo.isOpen
                  ? 'bg-[#E7F5EE]/95 text-[#0F5132]'
                  : 'bg-[#FEECEB]/95 text-[#991B1B]'
              }`}
            >
              {openLabel}
            </span>
          )}
        </div>
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
          <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#0B2E23]/85 text-[#FAF7F0] backdrop-blur-sm">
            {translateCategory(vendor.category, lang)}
          </span>
          {distanceKm != null && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-bold bg-blue-600/90 text-white backdrop-blur-sm">
              <LocateFixed className="w-3 h-3" />
              {formatDistance(distanceKm)}
            </span>
          )}
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="mb-3">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-lg font-bold text-[#0F3D2E] leading-snug">{vendor.businessName}</h3>
            {vendor.reviewCount > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FEF5DC] text-[#854D0E] text-xs font-bold shrink-0">
                <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                {vendor.ratingAvg}
              </span>
            )}
          </div>
          <p className="text-xs font-medium text-[#52695F] mt-0.5">
            {t.directory.proprietor}: {vendor.fullName} • <span className="font-mono">{vendor.vendorId}</span>
          </p>
        </div>

        <p className="text-sm text-slate-600 line-clamp-2 mb-4 leading-relaxed">
          {vendor.description}
        </p>

        <div className="space-y-1.5 text-xs text-slate-600 mb-5 mt-auto">
          <div className="flex items-start gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#14533C] shrink-0 mt-0.5" />
            <span>
              {vendor.locality}, {vendor.city}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-[#14533C] shrink-0" />
            <span className="truncate">{vendor.operatingHours}</span>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="w-3.5 h-3.5 text-[#14533C] shrink-0" />
            <span>+91 {vendor.mobile}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={`/vendors/${vendor.vendorId}`}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold vc-btn-primary"
          >
            {t.featuredSection.viewDetails}
            <ArrowRight className="w-4 h-4" />
          </Link>

          {onLocateOnMap && (
            <button
              type="button"
              onClick={() => onLocateOnMap(vendor)}
              className="p-2.5 rounded-xl vc-btn-cream"
              title="Pin on Map"
              aria-label="Pin on Map"
            >
              <MapPin className="w-4 h-4" />
            </button>
          )}

          {hasValidCoords(vendor.coordinates) && (
            <a
              href={getDirectionsUrl(vendor.coordinates.lat, vendor.coordinates.lng)}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 rounded-xl vc-btn-cream"
              title="Get Directions"
              aria-label="Get Directions"
            >
              <Navigation className="w-4 h-4" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
