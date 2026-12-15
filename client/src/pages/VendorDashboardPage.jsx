import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  CheckCheck,
  Eye,
  EyeOff,
  FileText,
  FileUp,
  Landmark,
  LifeBuoy,
  Megaphone,
  Save,
  Send,
  Sparkles,
  UserCog,
  ExternalLink,
  Star,
  Printer,
  BadgeCheck,
  MapPin,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import MapLocationPicker from '../components/MapLocationPicker';
import { VENDOR_CATEGORIES } from '../i18n/translations';
import { DEFAULT_CENTER, hasValidCoords } from '../utils/geo';

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}

export default function VendorDashboardPage() {
  const { setVendorProfile } = useAuth();
  const { lang, t } = useLanguage();
  const { addToast } = useToast();

  const [vendor, setVendor] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [schemes, setSchemes] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [ratingSummary, setRatingSummary] = useState({ ratingAvg: 0, reviewCount: 0 });
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  // Edit profile state
  const [editForm, setEditForm] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);

  // Document upload state
  const [docType, setDocType] = useState('Updated Identity / Ward Proof');
  const [docName, setDocName] = useState('');
  const [docDataUrl, setDocDataUrl] = useState('');
  const [resubmitReview, setResubmitReview] = useState(true);
  const [uploadingDoc, setUploadingDoc] = useState(false);

  // Support ticket state
  const [ticketForm, setTicketForm] = useState({
    category: 'General Question',
    subject: '',
    message: '',
  });
  const [sendingTicket, setSendingTicket] = useState(false);

  const loadDashboardData = async () => {
    try {
      const [meRes, notifRes, annRes, schRes, supRes] = await Promise.all([
        api.getMyVendorProfile(),
        api.getNotifications(),
        api.getAnnouncements(),
        api.getSchemes(),
        api.getSupportTickets(),
      ]);
      setVendor(meRes.vendor);
      setVendorProfile(meRes.vendor);
      setEditForm({
        fullName: meRes.vendor.fullName,
        mobile: meRes.vendor.mobile,
        businessName: meRes.vendor.businessName,
        category: meRes.vendor.category,
        address: meRes.vendor.address,
        city: meRes.vendor.city,
        locality: meRes.vendor.locality,
        operatingHours: meRes.vendor.operatingHours,
        description: meRes.vendor.description,
        coordinates: hasValidCoords(meRes.vendor.coordinates)
          ? { lat: meRes.vendor.coordinates.lat, lng: meRes.vendor.coordinates.lng }
          : DEFAULT_CENTER,
      });
      setNotifications(notifRes.notifications || []);
      setAnnouncements(annRes.announcements || []);
      setSchemes(schRes.schemes || []);
      setTickets(supRes.tickets || []);
      if (meRes.vendor.status === 'Approved' && meRes.vendor.isVisible) {
        api
          .getVendorReviews(meRes.vendor.vendorId)
          .then((r) => {
            setReviews(r.reviews || []);
            setRatingSummary({ ratingAvg: r.ratingAvg || 0, reviewCount: r.reviewCount || 0 });
          })
          .catch(() => {});
      }
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleToggleVisibility = async () => {
    try {
      const res = await api.toggleMyVisibility(!vendor.isVisible);
      setVendor(res.vendor);
      addToast(res.message);
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await api.updateMyVendorProfile(editForm);
      setVendor(res.vendor);
      setVendorProfile(res.vendor);
      addToast('Vendor profile updated successfully!');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2.5 * 1024 * 1024) {
      addToast('Photo must be under 2.5 MB.', 'error');
      return;
    }
    const dataUrl = await readFileAsDataUrl(file);
    try {
      const res = await api.updateMyVendorProfile({ photoUrl: dataUrl });
      setVendor(res.vendor);
      addToast('Vendor photograph updated!');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleDocFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2.5 * 1024 * 1024) {
      addToast('File must be under 2.5 MB.', 'error');
      return;
    }
    const dataUrl = await readFileAsDataUrl(file);
    setDocDataUrl(dataUrl);
    setDocName(file.name);
  };

  const attachSampleUpdatedDoc = () => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="300" viewBox="0 0 480 300">
      <rect width="480" height="300" rx="12" fill="#FAF7F0" stroke="#0F3D2E" stroke-width="3"/>
      <rect width="480" height="52" rx="10" fill="#0F3D2E"/>
      <text x="20" y="33" font-family="Arial" font-size="16" font-weight="700" fill="#FFFFFF">UPDATED DEMO VERIFICATION DOCUMENT</text>
      <text x="20" y="100" font-family="Arial" font-size="15" font-weight="700" fill="#0F3D2E">${vendor.fullName} (${vendor.vendorId})</text>
      <text x="20" y="135" font-family="Arial" font-size="13" fill="#334155">Clear Re-uploaded Ward / Identity Proof</text>
    </svg>`;
    setDocDataUrl(`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`);
    setDocName('Updated_Verification_Doc.svg');
  };

  const handleUploadDoc = async (e) => {
    e.preventDefault();
    if (!docDataUrl) {
      addToast('Please select a document to upload.', 'error');
      return;
    }
    setUploadingDoc(true);
    try {
      const res = await api.uploadMyDocument({
        name: docName,
        type: docType,
        dataUrl: docDataUrl,
        resubmitForReview: vendor.status === 'Rejected' && resubmitReview,
      });
      setVendor(res.vendor);
      setDocDataUrl('');
      setDocName('');
      addToast(res.message);
      const notifRes = await api.getNotifications();
      setNotifications(notifRes.notifications || []);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setUploadingDoc(false);
    }
  };

  const handleMarkAllRead = async () => {
    await api.markNotificationsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    addToast('All notifications marked as read.');
  };

  const handleMarkOneRead = async (notificationId) => {
    await api.markNotificationsRead(notificationId);
    setNotifications((prev) =>
      prev.map((n) => (n.notificationId === notificationId ? { ...n, isRead: true } : n))
    );
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    setSendingTicket(true);
    try {
      const res = await api.createSupportTicket({
        requesterName: vendor.fullName,
        requesterContact: vendor.mobile,
        vendorId: vendor.vendorId,
        ...ticketForm,
      });
      setTickets((prev) => [res.ticket, ...prev]);
      setTicketForm({ category: 'General Question', subject: '', message: '' });
      addToast(`Support request ${res.ticket.ticketId} created!`);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSendingTicket(false);
    }
  };

  if (loading || !vendor) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#0F3D2E] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const tabs = [
    { id: 'overview', label: 'Overview & Profile', icon: UserCog },
    { id: 'documents', label: `Documents (${vendor.documents?.length || 0})`, icon: FileText },
    { id: 'notifications', label: `Notifications (${unreadCount})`, icon: Bell },
    { id: 'reviews', label: `Reviews (${reviews.length})`, icon: Star },
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
    { id: 'schemes', label: 'Schemes', icon: Landmark },
    { id: 'support', label: `Support (${tickets.length})`, icon: LifeBuoy },
  ];

  return (
    <div className="py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Welcome & Status Banner */}
        <div className="vc-card p-6 sm:p-8 bg-[#0F3D2E] text-white">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-start sm:items-center gap-4">
              <img
                src={vendor.photoUrl}
                alt={vendor.businessName}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-white/30 shrink-0 bg-[#FAF7F0]"
              />
              <div>
                <p className="text-xs font-semibold text-[#A7F3D0] uppercase tracking-wider">
                  {t.dashboard.welcome}, {vendor.fullName}
                </p>
                <h1 className="text-2xl sm:text-3xl font-extrabold mt-0.5">{vendor.businessName}</h1>
                <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-[#D5E5DD]">
                  <span className="font-mono bg-white/15 px-2.5 py-1 rounded-md text-white font-bold">
                    {t.dashboard.vendorId}: {vendor.vendorId}
                  </span>
                  <span>• {vendor.locality}, {vendor.city}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-3">
              <div className="flex items-center gap-2.5 bg-white/10 px-4 py-2 rounded-xl border border-white/15">
                <span className="text-xs font-semibold text-[#D5E5DD]">{t.dashboard.appStatus}:</span>
                <StatusBadge status={vendor.status} />
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  onClick={handleToggleVisibility}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                    vendor.isVisible
                      ? 'bg-[#E7F5EE] text-[#0F5132] border-[#B7DFCB]'
                      : 'bg-white/15 text-white border-white/25'
                  }`}
                >
                  {vendor.isVisible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  {vendor.isVisible ? 'Directory: Visible' : 'Directory: Hidden'}
                </button>
                {vendor.status === 'Approved' && vendor.isVisible && (
                  <Link
                    to={`/vendors/${vendor.vendorId}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#FAF7F0] text-[#0F3D2E] hover:bg-white"
                  >
                    Public Card <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Status Alerts: Rejection or Missing Docs */}
        {vendor.status === 'Rejected' && (
          <div className="rounded-2xl bg-[#FEECEB] border border-[#F7C2BE] p-5 flex items-start gap-3 text-[#991B1B]">
            <AlertTriangle className="w-6 h-6 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-extrabold">Application Rejected by Municipal Officer</h2>
              <p className="text-sm mt-1">{vendor.rejectionReason}</p>
              <button
                onClick={() => setActiveTab('documents')}
                className="mt-2.5 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#991B1B] text-white text-xs font-bold hover:opacity-90"
              >
                Upload Updated Document & Resubmit
              </button>
            </div>
          </div>
        )}

        {vendor.missingDocumentNote && vendor.status !== 'Approved' && (
          <div className="rounded-2xl bg-[#FEF5DC] border border-[#F3D88B] p-4 flex items-start gap-3 text-[#854D0E]">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="text-sm">
              <strong className="font-bold">Municipal Officer Note: </strong>
              {vendor.missingDocumentNote}
            </div>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {tabs.map((tb) => {
            const Icon = tb.icon;
            const active = activeTab === tb.id;
            return (
              <button
                key={tb.id}
                onClick={() => setActiveTab(tb.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                  active
                    ? 'bg-[#0F3D2E] text-white shadow-sm'
                    : 'bg-white border border-[#E6DCC7] text-[#0F3D2E] hover:bg-[#F3EDE0]'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tb.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form onSubmit={handleSaveProfile} className="lg:col-span-8 vc-card p-6 sm:p-7 space-y-5">
              <div className="flex items-center justify-between border-b border-[#F3EDE0] pb-3">
                <h2 className="text-lg font-bold text-[#0F3D2E]">{t.dashboard.editProfile}</h2>
                <span className="text-xs text-slate-500">Email: {vendor.email}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={editForm.fullName || ''}
                    onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                    className="vc-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Mobile Number</label>
                  <input
                    type="tel"
                    required
                    value={editForm.mobile || ''}
                    onChange={(e) => setEditForm({ ...editForm, mobile: e.target.value })}
                    className="vc-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Business / Shop Name</label>
                  <input
                    type="text"
                    required
                    value={editForm.businessName || ''}
                    onChange={(e) => setEditForm({ ...editForm, businessName: e.target.value })}
                    className="vc-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Category</label>
                  <select
                    value={editForm.category || ''}
                    onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                    className="vc-input"
                  >
                    {VENDOR_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold mb-1">Complete Address</label>
                  <input
                    type="text"
                    required
                    value={editForm.address || ''}
                    onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                    className="vc-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={editForm.city || ''}
                    onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                    className="vc-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Area / Locality</label>
                  <input
                    type="text"
                    required
                    value={editForm.locality || ''}
                    onChange={(e) => setEditForm({ ...editForm, locality: e.target.value })}
                    className="vc-input"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold mb-1">Operating Hours</label>
                  <input
                    type="text"
                    required
                    value={editForm.operatingHours || ''}
                    onChange={(e) => setEditForm({ ...editForm, operatingHours: e.target.value })}
                    className="vc-input"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold mb-1">Business Description</label>
                  <textarea
                    rows={3}
                    required
                    value={editForm.description || ''}
                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                    className="vc-input"
                  />
                </div>
                <div className="sm:col-span-2 pt-2">
                  <MapLocationPicker
                    value={editForm.coordinates}
                    onChange={(coords) => setEditForm({ ...editForm, coordinates: coords })}
                    addressQuery={[editForm.address, editForm.locality, editForm.city]
                      .filter(Boolean)
                      .join(', ')}
                    onReverseGeocode={(rev) => {
                      setEditForm((prev) => ({
                        ...prev,
                        address: rev.address || prev.address,
                        locality: rev.locality || prev.locality,
                        city: rev.city || prev.city,
                      }));
                    }}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold vc-btn-primary disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                {savingProfile ? 'Saving...' : 'Save Profile Changes'}
              </button>
            </form>

            <div className="lg:col-span-4 space-y-6">
              <div className="vc-card p-6">
                <h3 className="text-base font-bold text-[#0F3D2E] mb-3">Stall Photograph</h3>
                <img
                  src={vendor.photoUrl}
                  alt={vendor.businessName}
                  className="w-full h-44 object-cover rounded-xl border border-[#E6DCC7] mb-3"
                />
                <label className="cursor-pointer w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-bold vc-btn-cream">
                  <FileUp className="w-4 h-4" />
                  Update Stall Photograph
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handlePhotoChange}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="vc-card p-6 bg-[#FAF7F0] space-y-2.5 text-xs">
                <h3 className="text-sm font-bold text-[#0F3D2E]">Verification Summary</h3>
                <div className="flex justify-between">
                  <span className="text-slate-500">Status</span>
                  <StatusBadge status={vendor.status} />
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Submitted On</span>
                  <span className="font-semibold">{new Date(vendor.createdAt).toLocaleDateString()}</span>
                </div>
                {vendor.reviewedBy && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Reviewed By</span>
                    <span className="font-semibold">{vendor.reviewedBy}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-500">GPS Coordinates</span>
                  <span className="font-mono font-semibold text-[#0F3D2E]">
                    {hasValidCoords(vendor.coordinates)
                      ? `${vendor.coordinates.lat.toFixed(4)}, ${vendor.coordinates.lng.toFixed(4)}`
                      : 'Not pinned'}
                  </span>
                </div>
              </div>

              {/* Digital Registry ID Card */}
              <div className="vc-card p-5 bg-[#0F3D2E] text-white space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#A7F3D0]">
                    <BadgeCheck className="w-4 h-4" />
                    Digital Vendor ID Card
                  </span>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="no-print inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold"
                  >
                    <Printer className="w-3.5 h-3.5" /> Print
                  </button>
                </div>
                <div className="p-3.5 rounded-xl bg-white text-[#14231D] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-extrabold text-[#0F3D2E]">
                      {vendor.vendorId}
                    </span>
                    <StatusBadge status={vendor.status} />
                  </div>
                  <p className="text-sm font-extrabold text-[#0F3D2E]">{vendor.businessName}</p>
                  <p className="text-xs text-slate-600">{vendor.fullName} • +91 {vendor.mobile}</p>
                  <p className="text-[11px] text-slate-500 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#14533C]" />
                    {vendor.locality}, {vendor.city}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'documents' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 vc-card p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#0F3D2E]">Uploaded Verification Documents</h2>
              <div className="space-y-4">
                {(vendor.documents || []).map((doc, i) => (
                  <div key={i} className="p-4 rounded-xl bg-[#FAF7F0] border border-[#E6DCC7] space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[#0F3D2E]">{doc.name}</p>
                        <p className="text-xs text-slate-500">
                          {doc.type} • Uploaded {new Date(doc.uploadedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          doc.verified
                            ? 'bg-[#E7F5EE] text-[#0F5132]'
                            : 'bg-[#FEF5DC] text-[#854D0E]'
                        }`}
                      >
                        {doc.verified ? 'Verified' : 'Pending Review'}
                      </span>
                    </div>
                    {doc.dataUrl?.startsWith('data:application/pdf') ? (
                      <a
                        href={doc.dataUrl}
                        download={doc.name}
                        className="inline-block text-xs font-bold text-[#14533C] underline"
                      >
                        Download Attached PDF
                      </a>
                    ) : (
                      <img
                        src={doc.dataUrl}
                        alt={doc.name}
                        className="w-full max-h-52 object-contain rounded-lg bg-white border border-[#E6DCC7]"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>

            <form onSubmit={handleUploadDoc} className="lg:col-span-5 vc-card p-6 space-y-4 h-fit">
              <h2 className="text-lg font-bold text-[#0F3D2E]">{t.dashboard.uploadDocs}</h2>
              <div>
                <label className="block text-xs font-bold mb-1">Document Type</label>
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                  className="vc-input text-sm"
                >
                  <option value="Updated Identity / Ward Proof">Updated Identity / Ward Proof</option>
                  <option value="Aadhaar / Voter ID">Aadhaar / Voter ID</option>
                  <option value="FSSAI / Hygiene Certificate">FSSAI / Hygiene Certificate</option>
                  <option value="Zone Allocation Receipt">Zone Allocation Receipt</option>
                </select>
              </div>

              <div className="flex flex-wrap gap-2">
                <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold vc-btn-cream">
                  <FileUp className="w-4 h-4" />
                  Select File (Image/PDF)
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    onChange={handleDocFile}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={attachSampleUpdatedDoc}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#E7F5EE] text-[#0F5132] text-xs font-bold"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Use Demo Doc
                </button>
              </div>

              {docName && <p className="text-xs font-bold text-[#0F5132]">Ready to upload: {docName}</p>}

              {vendor.status === 'Rejected' && (
                <label className="flex items-center gap-2 text-xs font-semibold text-[#0F3D2E]">
                  <input
                    type="checkbox"
                    checked={resubmitReview}
                    onChange={(e) => setResubmitReview(e.target.checked)}
                  />
                  Resubmit application to Pending for officer re-review
                </label>
              )}

              <button
                type="submit"
                disabled={uploadingDoc}
                className="w-full py-2.5 rounded-xl text-sm font-bold vc-btn-primary disabled:opacity-60"
              >
                {uploadingDoc ? 'Uploading...' : 'Upload Document'}
              </button>
            </form>
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="vc-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#F3EDE0] pb-3">
              <h2 className="text-lg font-bold text-[#0F3D2E]">{t.dashboard.notifications}</h2>
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#14533C] hover:underline"
                >
                  <CheckCheck className="w-4 h-4" /> Mark all as read
                </button>
              )}
            </div>
            <div className="space-y-3">
              {notifications.length === 0 ? (
                <p className="text-sm text-slate-500">No notifications yet.</p>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.notificationId}
                    onClick={() => !n.isRead && handleMarkOneRead(n.notificationId)}
                    className={`p-4 rounded-xl border transition-colors ${
                      n.isRead
                        ? 'bg-white border-[#E6DCC7]'
                        : 'bg-[#F2FAF5] border-[#A7DFC2] cursor-pointer hover:bg-[#E7F5EE]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#0F3D2E]">{n.title}</span>
                      <span className="text-xs text-slate-400">
                        {new Date(n.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 mt-1">{n.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="vc-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F3EDE0] pb-3">
              <div>
                <h2 className="text-lg font-bold text-[#0F3D2E]">Customer Reviews & Feedback</h2>
                <p className="text-xs text-slate-500">
                  Community ratings submitted on your public VendorConnect profile
                </p>
              </div>
              {ratingSummary.reviewCount > 0 && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FEF5DC] border border-[#F3D88B] text-[#854D0E] text-sm font-bold">
                  <Star className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]" />
                  {ratingSummary.ratingAvg} / 5 ({ratingSummary.reviewCount} reviews)
                </div>
              )}
            </div>

            {reviews.length === 0 ? (
              <p className="text-sm text-slate-500">
                No customer reviews yet. Approved and visible stalls can receive feedback on their public profile page.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {reviews.map((rev) => (
                  <div key={rev.reviewId} className="p-4 rounded-xl bg-[#FAF7F0] border border-[#E6DCC7] space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-[#0F3D2E]">{rev.reviewerName}</span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#B47B1B]">
                        <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                        {rev.rating}/5
                      </span>
                    </div>
                    {rev.comment && <p className="text-xs text-slate-700">{rev.comment}</p>}
                    <p className="text-[11px] text-slate-400">
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'announcements' && (
          <div className="vc-card p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#0F3D2E]">{t.dashboard.announcements}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {announcements.map((a) => (
                <div key={a.announcementId} className="p-5 rounded-xl bg-[#FAF7F0] border border-[#E6DCC7]">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#0F3D2E] text-white font-bold">
                      {a.category}
                    </span>
                    <span className="text-slate-500">{new Date(a.createdAt).toLocaleDateString()}</span>
                  </div>
                  <h3 className="text-base font-bold text-[#0F3D2E]">
                    {lang === 'kn' && a.titleKn ? a.titleKn : a.title}
                  </h3>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                    {lang === 'kn' && a.contentKn ? a.contentKn : a.content}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'schemes' && (
          <div className="vc-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[#0F3D2E]">{t.dashboard.schemes}</h2>
              <Link to="/schemes" className="text-xs font-bold text-[#14533C] hover:underline">
                View Full Guidelines & Procedures →
              </Link>
            </div>
            <p className="text-xs bg-[#FEF5DC] border border-[#F3D88B] text-[#854D0E] px-4 py-2.5 rounded-xl">
              Sample reference information only. Portal registration does not submit a government scheme application or guarantee eligibility.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {schemes.map((s) => (
                <div key={s.id} className="p-5 rounded-xl bg-[#FAF7F0] border border-[#E6DCC7] flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#E7F5EE] text-[#0F5132]">
                        {s.badge}
                      </span>
                      {s.lastUpdated && (
                        <span className="text-[11px] font-bold text-[#0F3D2E]">{s.lastUpdated}</span>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-[#0F3D2E]">
                      {lang === 'kn' && s.titleKn ? s.titleKn : s.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                      {lang === 'kn' && s.summaryKn ? s.summaryKn : s.summary}
                    </p>
                  </div>
                  {s.officialUrl && (
                    <a
                      href={s.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#14533C] hover:underline"
                    >
                      Open Official Portal <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'support' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form onSubmit={handleCreateTicket} className="lg:col-span-5 vc-card p-6 space-y-4 h-fit">
              <h2 className="text-lg font-bold text-[#0F3D2E]">Submit Support Request</h2>
              <div>
                <label className="block text-xs font-bold mb-1">Category</label>
                <select
                  value={ticketForm.category}
                  onChange={(e) => setTicketForm({ ...ticketForm, category: e.target.value })}
                  className="vc-input text-sm"
                >
                  <option value="General Question">General Question</option>
                  <option value="Registration Issue">Registration Issue</option>
                  <option value="Document Update">Document Update</option>
                  <option value="Zone Allocation">Zone Allocation</option>
                  <option value="Complaint">Complaint</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Subject *</label>
                <input
                  type="text"
                  required
                  value={ticketForm.subject}
                  onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })}
                  placeholder="Summary of your request"
                  className="vc-input"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Message *</label>
                <textarea
                  rows={4}
                  required
                  value={ticketForm.message}
                  onChange={(e) => setTicketForm({ ...ticketForm, message: e.target.value })}
                  placeholder="Explain your issue or question..."
                  className="vc-input"
                />
              </div>
              <button
                type="submit"
                disabled={sendingTicket}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold vc-btn-primary"
              >
                <Send className="w-4 h-4" />
                {sendingTicket ? 'Submitting...' : 'Submit Ticket'}
              </button>
            </form>

            <div className="lg:col-span-7 vc-card p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#0F3D2E]">Your Support History</h2>
              {tickets.length === 0 ? (
                <p className="text-sm text-slate-500">You have not submitted any support requests yet.</p>
              ) : (
                <div className="space-y-3">
                  {tickets.map((tk) => (
                    <div key={tk.ticketId} className="p-4 rounded-xl bg-[#FAF7F0] border border-[#E6DCC7] space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-[#0F3D2E]">
                          {tk.ticketId} • {tk.category}
                        </span>
                        <StatusBadge status={tk.status} />
                      </div>
                      <h3 className="text-sm font-bold text-[#14231D]">{tk.subject}</h3>
                      <p className="text-xs text-slate-600">{tk.message}</p>
                      {tk.adminResponse && (
                        <div className="p-3 rounded-lg bg-white border border-[#B7DFCB] text-xs">
                          <span className="font-bold text-[#0F5132] block mb-0.5">
                            Officer Reply ({tk.respondedBy}):
                          </span>
                          <span className="text-slate-700">{tk.adminResponse}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
