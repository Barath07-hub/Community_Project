import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  Clock,
  MapPin,
  Phone,
  Store,
  User,
  Calendar,
  Navigation,
  Share2,
  Star,
  Flag,
  LocateFixed,
  Send,
  Check,
} from 'lucide-react';
import { api } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { translateCategory } from '../i18n/translations';
import { useToast } from '../context/ToastContext';
import LocationMap from '../components/LocationMap';
import {
  formatDistance,
  getDirectionsUrl,
  hasValidCoords,
  haversineKm,
  makeFallbackVendorPhoto,
  parseOperatingStatus,
} from '../utils/geo';

export default function VendorProfilePage() {
  const { vendorId } = useParams();
  const { lang, t } = useLanguage();
  const { addToast } = useToast();

  const [vendor, setVendor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  const [userLocation, setUserLocation] = useState(null);
  const [locating, setLocating] = useState(false);

  const [reviewForm, setReviewForm] = useState({
    reviewerName: '',
    rating: 5,
    comment: '',
  });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .getPublicVendorById(vendorId)
      .then((res) => {
        setVendor(res.vendor);
        setReviews(res.reviews || []);
        setError('');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [vendorId]);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      addToast('Vendor profile link copied to clipboard!');
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      addToast('Copy the URL from your browser address bar to share.', 'info');
    }
  };

  const handleDetectDistance = () => {
    if (!navigator.geolocation) {
      addToast('Geolocation is not supported by your browser.', 'error');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        });
        setLocating(false);
        addToast('Distance calculated from your current location.');
      },
      () => {
        setLocating(false);
        addToast('Unable to access GPS location.', 'error');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewForm.reviewerName.trim()) {
      addToast('Please enter your name.', 'error');
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await api.submitVendorReview(vendor.vendorId, reviewForm);
      setReviews(res.reviews || []);
      setVendor((prev) => ({
        ...prev,
        ratingAvg: res.ratingAvg,
        reviewCount: res.reviewCount,
      }));
      setReviewForm({ reviewerName: '', rating: 5, comment: '' });
      addToast(res.message);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#0F3D2E] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !vendor) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="vc-card p-10">
          <h1 className="text-2xl font-bold text-[#0F3D2E] mb-2">Vendor Profile Unavailable</h1>
          <p className="text-sm text-slate-600 mb-6">
            {error || 'This vendor profile is either pending approval, hidden, or does not exist.'}
          </p>
          <Link
            to="/find-vendors"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold vc-btn-primary"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Vendor Directory
          </Link>
        </div>
      </div>
    );
  }

  const openInfo = parseOperatingStatus(vendor.operatingHours);
  const openLabel =
    openInfo.isOpen === true
      ? t.directory.openNow
      : openInfo.isOpen === false
      ? t.directory.closedNow
      : openInfo.label;
  const distanceKm =
    userLocation && hasValidCoords(vendor.coordinates)
      ? haversineKm(
          userLocation.lat,
          userLocation.lng,
          vendor.coordinates.lat,
          vendor.coordinates.lng
        )
      : null;

  return (
    <div className="py-10 sm:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/find-vendors"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#14533C] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Find Vendors
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold vc-btn-cream"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-[#0F5132]" /> : <Share2 className="w-3.5 h-3.5" />}
              {copiedLink ? 'Link Copied' : 'Share Profile'}
            </button>

            <Link
              to={`/contact?vendorId=${encodeURIComponent(vendor.vendorId)}&category=${encodeURIComponent('Complaint')}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-white border border-[#E6DCC7] text-slate-700 hover:bg-[#FAF7F0]"
            >
              <Flag className="w-3.5 h-3.5 text-[#991B1B]" />
              Report Issue
            </Link>
          </div>
        </div>

        {/* Main Profile Header Card */}
        <div className="vc-card overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 bg-[#F3EDE0]">
            <img
              src={vendor.photoUrl || makeFallbackVendorPhoto(vendor.businessName, vendor.category)}
              alt={vendor.businessName}
              className="w-full h-full min-h-[280px] object-cover"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = makeFallbackVendorPhoto(vendor.businessName, vendor.category);
              }}
            />
          </div>

          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#E7F5EE] text-[#0F5132] border border-[#B7DFCB]">
                  <BadgeCheck className="w-4 h-4" />
                  {t.directory.verifiedBadge}
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#FAF7F0] border border-[#E6DCC7] text-[#0F3D2E]">
                  {translateCategory(vendor.category, lang)}
                </span>
                {openInfo.isOpen !== null && (
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      openInfo.isOpen
                        ? 'bg-[#E7F5EE] text-[#0F5132]'
                        : 'bg-[#FEECEB] text-[#991B1B]'
                    }`}
                  >
                    {openLabel}
                  </span>
                )}
                {vendor.reviewCount > 0 && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FEF5DC] text-[#854D0E] text-xs font-bold">
                    <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                    {vendor.ratingAvg} ({vendor.reviewCount}{' '}
                    {vendor.reviewCount === 1 ? 'review' : 'reviews'})
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F3D2E]">
                {vendor.businessName}
              </h1>
              <p className="text-sm font-semibold text-[#52695F] mt-1 flex items-center gap-2">
                <User className="w-4 h-4" />
                {t.directory.proprietor}: {vendor.fullName} •{' '}
                <span className="font-mono text-xs bg-[#F3EDE0] px-2 py-0.5 rounded">
                  {vendor.vendorId}
                </span>
              </p>

              <p className="text-sm sm:text-base text-slate-700 leading-relaxed mt-5">
                {vendor.description}
              </p>
            </div>

            <div className="mt-6 pt-6 border-t border-[#E6DCC7] space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#14533C] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-slate-500 uppercase">Vending Location</p>
                    <p className="font-semibold text-[#14231D]">
                      {vendor.address}, {vendor.locality}, {vendor.city}
                    </p>
                    {distanceKm != null && (
                      <p className="text-xs font-bold text-blue-700 mt-0.5">
                        {formatDistance(distanceKm)} from your location
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-[#14533C] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-slate-500 uppercase">Operating Hours</p>
                    <p className="font-semibold text-[#14231D]">{vendor.operatingHours}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#14533C] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-slate-500 uppercase">Contact Number</p>
                    <a
                      href={`tel:+91${vendor.mobile}`}
                      className="font-bold text-[#14533C] hover:underline"
                    >
                      +91 {vendor.mobile}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Calendar className="w-5 h-5 text-[#14533C] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-slate-500 uppercase">Registry Member Since</p>
                    <p className="font-semibold text-[#14231D]">
                      {new Date(vendor.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-2.5 pt-2">
                {hasValidCoords(vendor.coordinates) && (
                  <a
                    href={getDirectionsUrl(vendor.coordinates.lat, vendor.coordinates.lng)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold vc-btn-primary"
                  >
                    <Navigation className="w-4 h-4" />
                    Get Directions
                  </a>
                )}

                <a
                  href={`tel:+91${vendor.mobile}`}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold vc-btn-cream"
                >
                  <Phone className="w-4 h-4" />
                  Call Stall
                </a>

                <button
                  type="button"
                  onClick={handleDetectDistance}
                  disabled={locating}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white border border-[#D5CAB2] text-[#0F3D2E] hover:bg-[#FAF7F0] disabled:opacity-60"
                >
                  <LocateFixed className="w-4 h-4 text-[#14533C]" />
                  {locating ? 'Locating...' : distanceKm != null ? 'Refresh Distance' : 'Check Distance'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Location Map */}
        <LocationMap
          vendors={[vendor]}
          selectedId={vendor.vendorId}
          userLocation={userLocation}
          onUserLocationChange={setUserLocation}
          title={`Exact Stall Map — ${vendor.businessName}`}
          heightClass="h-[360px] sm:h-[420px]"
        />

        {/* Community Reviews & Feedback */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 vc-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#F3EDE0] pb-3">
              <div>
                <h2 className="text-lg font-bold text-[#0F3D2E]">Community Reviews & Ratings</h2>
                <p className="text-xs text-slate-500">
                  Public feedback from neighborhood customers
                </p>
              </div>
              {vendor.reviewCount > 0 && (
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FAF7F0] border border-[#E6DCC7]">
                  <Star className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]" />
                  <span className="text-sm font-extrabold text-[#0F3D2E]">{vendor.ratingAvg}</span>
                  <span className="text-xs text-slate-500">({vendor.reviewCount})</span>
                </div>
              )}
            </div>

            {reviews.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">
                No customer reviews yet. Be the first to share your experience with {vendor.businessName}!
              </p>
            ) : (
              <div className="space-y-3">
                {reviews.map((rev) => (
                  <div
                    key={rev.reviewId}
                    className="p-4 rounded-xl bg-[#FAF7F0] border border-[#E6DCC7] space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#0F3D2E]">{rev.reviewerName}</span>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-3.5 h-3.5 ${
                              star <= rev.rating
                                ? 'fill-[#F59E0B] text-[#F59E0B]'
                                : 'text-slate-300'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    {rev.comment && (
                      <p className="text-xs text-slate-700 leading-relaxed">{rev.comment}</p>
                    )}
                    <p className="text-[11px] text-slate-400">
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={handleSubmitReview} className="lg:col-span-5 vc-card p-6 space-y-4 h-fit">
            <h3 className="text-lg font-bold text-[#0F3D2E]">Leave a Customer Review</h3>

            <div>
              <label className="block text-xs font-bold text-[#14231D] mb-1.5">Your Name *</label>
              <input
                type="text"
                required
                value={reviewForm.reviewerName}
                onChange={(e) => setReviewForm({ ...reviewForm, reviewerName: e.target.value })}
                placeholder="e.g., Arjun Kumar"
                className="vc-input text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#14231D] mb-1.5">Rating *</label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setReviewForm({ ...reviewForm, rating: n })}
                    className={`p-2 rounded-lg border transition-colors ${
                      reviewForm.rating >= n
                        ? 'bg-[#FEF5DC] border-[#F59E0B]'
                        : 'bg-white border-[#E6DCC7]'
                    }`}
                    aria-label={`Rate ${n} stars`}
                  >
                    <Star
                      className={`w-5 h-5 ${
                        reviewForm.rating >= n
                          ? 'fill-[#F59E0B] text-[#F59E0B]'
                          : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
                <span className="text-xs font-bold text-[#0F3D2E] ml-1">
                  {reviewForm.rating} / 5
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#14231D] mb-1.5">
                Review Comment (Optional)
              </label>
              <textarea
                rows={3}
                value={reviewForm.comment}
                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                placeholder="Share quality, freshness, hygiene, or service feedback..."
                className="vc-input text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={submittingReview}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold vc-btn-primary disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        </div>

        {/* Notice */}
        <div className="rounded-xl bg-[#FAF7F0] border border-[#E6DCC7] px-5 py-4 flex items-center gap-3 text-xs text-slate-600">
          <Store className="w-4 h-4 text-[#0F3D2E] shrink-0" />
          <span>
            Private identity and municipal verification documents are protected and never exposed on public vendor profiles.
          </span>
        </div>
      </div>
    </div>
  );
}
