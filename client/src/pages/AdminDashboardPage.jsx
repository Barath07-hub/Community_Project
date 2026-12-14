import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  Clock,
  Download,
  Edit3,
  Eye,
  FileCheck,
  Landmark,
  LifeBuoy,
  Map as MapIcon,
  Megaphone,
  Plus,
  Search,
  Send,
  ShieldAlert,
  Trash2,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import StatsChart from '../components/StatsChart';
import LocationMap from '../components/LocationMap';
import MapLocationPicker from '../components/MapLocationPicker';
import { VENDOR_CATEGORIES } from '../i18n/translations';
import { DEFAULT_CENTER, hasValidCoords } from '../utils/geo';

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { addToast } = useToast();

  const [overview, setOverview] = useState(null);
  const [vendors, setVendors] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [activeTab, setActiveTab] = useState('vendors');
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Inspect / Action Modal
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [missingNote, setMissingNote] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [editData, setEditData] = useState({});

  // Announcement form
  const [annForm, setAnnForm] = useState({
    title: '',
    titleKn: '',
    category: 'Municipal Notice',
    priority: 'Normal',
    content: '',
    contentKn: '',
  });

  // Ticket reply state
  const [replyDrafts, setReplyDrafts] = useState({});

  const loadAll = async () => {
    try {
      const [ov, vList, ann, sup] = await Promise.all([
        api.getAdminOverview(),
        api.getAdminVendors({ search, status: statusFilter, category: categoryFilter }),
        api.getAnnouncements(true),
        api.getSupportTickets(),
      ]);
      setOverview(ov);
      setVendors(vList.vendors || []);
      setAnnouncements(ann.announcements || []);
      setTickets(sup.tickets || []);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [search, statusFilter, categoryFilter]);

  const openVendorModal = async (vendorId) => {
    try {
      const res = await api.getAdminVendorDetail(vendorId);
      setSelectedVendor(res.vendor);
      setRejectReason(res.vendor.rejectionReason || '');
      setMissingNote(res.vendor.missingDocumentNote || '');
      setEditMode(false);
      setEditData({
        businessName: res.vendor.businessName,
        category: res.vendor.category,
        city: res.vendor.city,
        locality: res.vendor.locality,
        address: res.vendor.address,
        operatingHours: res.vendor.operatingHours,
        isActive: res.vendor.isActive !== false,
        featured: Boolean(res.vendor.featured),
        coordinates: hasValidCoords(res.vendor.coordinates)
          ? { lat: res.vendor.coordinates.lat, lng: res.vendor.coordinates.lng }
          : DEFAULT_CENTER,
      });
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleStatusDecision = async (vendorId, status) => {
    if (status === 'Rejected' && !rejectReason.trim()) {
      addToast('Please provide a rejection reason before rejecting.', 'error');
      return;
    }
    try {
      const res = await api.updateVendorStatus(vendorId, {
        status,
        rejectionReason: status === 'Rejected' ? rejectReason.trim() : '',
      });
      setSelectedVendor(res.vendor);
      addToast(res.message);
      loadAll();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleMissingDocNotice = async (vendorId) => {
    if (!missingNote.trim()) {
      addToast('Enter a note explaining which document is missing or unclear.', 'error');
      return;
    }
    try {
      const res = await api.sendMissingDocNotice(vendorId, missingNote.trim());
      setSelectedVendor(res.vendor);
      addToast('Missing document notification sent to vendor.');
      loadAll();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleAdminEditSave = async (e) => {
    e.preventDefault();
    try {
      const res = await api.adminUpdateVendor(selectedVendor.vendorId, editData);
      setSelectedVendor(res.vendor);
      setEditMode(false);
      addToast('Vendor record updated.');
      loadAll();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleToggleActive = async (v) => {
    try {
      await api.adminUpdateVendor(v.vendorId, { isActive: v.isActive === false });
      addToast(`Vendor ${v.vendorId} ${v.isActive === false ? 'activated' : 'deactivated'}.`);
      loadAll();
      if (selectedVendor?.vendorId === v.vendorId) {
        setSelectedVendor((prev) => ({ ...prev, isActive: v.isActive === false }));
      }
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleCreateAnnouncement = async (e) => {
    e.preventDefault();
    try {
      const res = await api.createAnnouncement(annForm);
      setAnnouncements((prev) => [res.announcement, ...prev]);
      setAnnForm({
        title: '',
        titleKn: '',
        category: 'Municipal Notice',
        priority: 'Normal',
        content: '',
        contentKn: '',
      });
      addToast('Announcement published and vendors notified!');
      loadAll();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleDeleteAnnouncement = async (id) => {
    try {
      await api.deleteAnnouncement(id);
      setAnnouncements((prev) => prev.filter((a) => a.announcementId !== id));
      addToast('Announcement deleted.');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleTicketReply = async (ticketId) => {
    const draft = replyDrafts[ticketId];
    if (!draft?.response?.trim()) {
      addToast('Please type a response message.', 'error');
      return;
    }
    try {
      const res = await api.respondSupportTicket(ticketId, {
        status: draft.status || 'Resolved',
        adminResponse: draft.response.trim(),
      });
      setTickets((prev) => prev.map((t) => (t.ticketId === ticketId ? res.ticket : t)));
      addToast(`Ticket ${ticketId} updated and vendor notified.`);
      loadAll();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Vendor ID',
      'Business Name',
      'Proprietor',
      'Mobile',
      'Email',
      'Category',
      'Address',
      'Locality',
      'City',
      'Status',
      'Latitude',
      'Longitude',
    ];
    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = vendors.map((v) =>
      [
        v.vendorId,
        v.businessName,
        v.fullName,
        v.mobile,
        v.email,
        v.category,
        v.address,
        v.locality,
        v.city,
        v.status,
        v.coordinates?.lat ?? '',
        v.coordinates?.lng ?? '',
      ]
        .map(escapeCsv)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vendorconnect-registry-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    addToast(`Exported ${vendors.length} vendor records to CSV.`);
  };

  if (loading && !overview) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#0F3D2E] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const stats = overview?.stats || {};

  return (
    <div className="py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="vc-card p-6 sm:p-8 bg-[#0F3D2E] text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#D9F99D] uppercase tracking-wider mb-1">
              <Landmark className="w-4 h-4" />
              {user?.department || 'Urban Street Vending Cell'}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">{t.admin.title}</h1>
            <p className="text-sm text-[#D5E5DD] mt-1">{t.admin.subtitle}</p>
          </div>
          <div className="text-left md:text-right bg-white/10 px-4 py-3 rounded-xl border border-white/15">
            <p className="text-xs text-[#A7F3D0] font-semibold">Signed in Officer</p>
            <p className="text-sm font-bold">{user?.name}</p>
            <p className="text-xs text-[#D5E5DD]">{user?.designation}</p>
          </div>
        </div>

        {/* Summary Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="vc-card p-5">
            <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-2">
              <span>{t.admin.totalVendors}</span>
              <Users className="w-4 h-4 text-[#0F3D2E]" />
            </div>
            <p className="text-3xl font-extrabold text-[#0F3D2E]">{stats.total ?? 0}</p>
          </div>
          <div className="vc-card p-5">
            <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-2">
              <span>{t.admin.approvedVendors}</span>
              <CheckCircle2 className="w-4 h-4 text-[#0F5132]" />
            </div>
            <p className="text-3xl font-extrabold text-[#0F5132]">{stats.approved ?? 0}</p>
          </div>
          <div className="vc-card p-5">
            <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-2">
              <span>{t.admin.pendingApps}</span>
              <Clock className="w-4 h-4 text-[#B47B1B]" />
            </div>
            <p className="text-3xl font-extrabold text-[#B47B1B]">{stats.pending ?? 0}</p>
          </div>
          <div className="vc-card p-5">
            <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-2">
              <span>{t.admin.rejectedApps}</span>
              <XCircle className="w-4 h-4 text-[#991B1B]" />
            </div>
            <p className="text-3xl font-extrabold text-[#991B1B]">{stats.rejected ?? 0}</p>
          </div>
        </div>

        {/* Admin Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'vendors', label: 'Vendor Management & Applications', icon: FileCheck },
            { id: 'map', label: 'Zone Coverage Map', icon: MapIcon },
            { id: 'analytics', label: 'Statistics & Recent Registrations', icon: BarChart3 },
            { id: 'announcements', label: `Announcements (${announcements.length})`, icon: Megaphone },
            { id: 'support', label: `Support Requests (${stats.openTickets ?? 0} Open)`, icon: LifeBuoy },
          ].map((tb) => {
            const Icon = tb.icon;
            return (
              <button
                key={tb.id}
                onClick={() => setActiveTab(tb.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                  activeTab === tb.id
                    ? 'bg-[#0F3D2E] text-white'
                    : 'bg-white border border-[#E6DCC7] text-[#0F3D2E] hover:bg-[#F3EDE0]'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tb.label}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Vendor Management Table */}
        {activeTab === 'vendors' && (
          <div className="vc-card p-5 sm:p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-5 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by Vendor ID, name, shop, locality, mobile..."
                  className="vc-input pl-10 text-sm"
                />
              </div>
              <div className="md:col-span-3">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="vc-input text-sm"
                >
                  <option value="All">All Statuses</option>
                  <option value="Pending">Pending Review</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
              <div className="md:col-span-3">
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="vc-input text-sm"
                >
                  <option value="All">All Categories</option>
                  {VENDOR_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-1 flex">
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold vc-btn-cream"
                  title="Export filtered registry as CSV"
                >
                  <Download className="w-4 h-4" />
                  <span className="md:hidden">Export CSV</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E6DCC7] text-xs uppercase text-slate-500 bg-[#FAF7F0]">
                    <th className="py-3 px-3">Vendor ID</th>
                    <th className="py-3 px-3">Business & Proprietor</th>
                    <th className="py-3 px-3">Category</th>
                    <th className="py-3 px-3">Location</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3EDE0] text-sm">
                  {vendors.map((v) => (
                    <tr key={v.vendorId} className="hover:bg-[#FAF7F0]/60">
                      <td className="py-3.5 px-3 font-mono text-xs font-bold text-[#0F3D2E] whitespace-nowrap">
                        {v.vendorId}
                        {v.isActive === false && (
                          <span className="block text-[10px] text-[#991B1B] font-sans">Deactivated</span>
                        )}
                      </td>
                      <td className="py-3.5 px-3">
                        <p className="font-bold text-[#14231D]">{v.businessName}</p>
                        <p className="text-xs text-slate-500">
                          {v.fullName} • +91 {v.mobile}
                        </p>
                      </td>
                      <td className="py-3.5 px-3 text-xs text-slate-700">{v.category}</td>
                      <td className="py-3.5 px-3 text-xs text-slate-700">
                        {v.locality}, {v.city}
                      </td>
                      <td className="py-3.5 px-3">
                        <StatusBadge status={v.status} />
                      </td>
                      <td className="py-3.5 px-3 text-right whitespace-nowrap space-x-2">
                        <button
                          onClick={() => openVendorModal(v.vendorId)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold vc-btn-primary"
                        >
                          <Eye className="w-3.5 h-3.5" /> Review
                        </button>
                        <button
                          onClick={() => handleToggleActive(v)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold vc-btn-cream"
                        >
                          {v.isActive === false ? 'Activate' : 'Deactivate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {vendors.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-sm text-slate-500">
                        No vendor records match the current filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 1.5: Interactive Municipal Zone Coverage Map */}
        {activeTab === 'map' && (
          <div className="space-y-4">
            <div className="vc-card p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {['All', 'Approved', 'Pending', 'Rejected'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                      statusFilter === st
                        ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]'
                        : 'bg-white text-[#0F3D2E] border-[#E6DCC7] hover:bg-[#FAF7F0]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
              <span className="text-xs text-slate-600">
                Click any map pin and choose <strong>Inspect Application</strong> to approve, reject, or adjust bay coordinates.
              </span>
            </div>

            <LocationMap
              vendors={vendors}
              showStatusColors={true}
              title="Municipal Ward & Vending Zone Coverage (All Statuses)"
              actionLabel="Inspect Application"
              onVendorAction={(v) => openVendorModal(v.vendorId)}
              heightClass="h-[440px] sm:h-[520px]"
            />
          </div>
        )}

        {/* Tab 2: Analytics & Recent Registrations */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <StatsChart
              byCategory={overview?.charts?.byCategory || []}
              statusBreakdown={overview?.charts?.statusBreakdown || []}
            />

            <div className="vc-card p-6">
              <h3 className="text-base font-bold text-[#0F3D2E] mb-4">Recent Registrations</h3>
              <div className="divide-y divide-[#F3EDE0]">
                {(overview?.recentRegistrations || []).map((v) => (
                  <div key={v.vendorId} className="py-3 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-[#0F3D2E]">
                        {v.businessName}{' '}
                        <span className="font-mono text-xs text-slate-500">({v.vendorId})</span>
                      </p>
                      <p className="text-xs text-slate-600">
                        {v.fullName} • {v.locality}, {v.city} • Submitted{' '}
                        {new Date(v.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={v.status} />
                      <button
                        onClick={() => openVendorModal(v.vendorId)}
                        className="text-xs font-bold text-[#14533C] hover:underline"
                      >
                        Inspect →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Announcements Manager */}
        {activeTab === 'announcements' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form onSubmit={handleCreateAnnouncement} className="lg:col-span-5 vc-card p-6 space-y-4 h-fit">
              <h2 className="text-lg font-bold text-[#0F3D2E] flex items-center gap-2">
                <Plus className="w-5 h-5" /> Publish Municipal Announcement
              </h2>
              <div>
                <label className="block text-xs font-bold mb-1">Title (English) *</label>
                <input
                  type="text"
                  required
                  value={annForm.title}
                  onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })}
                  className="vc-input"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Title (Kannada - Optional)</label>
                <input
                  type="text"
                  value={annForm.titleKn}
                  onChange={(e) => setAnnForm({ ...annForm, titleKn: e.target.value })}
                  className="vc-input"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Category</label>
                  <input
                    type="text"
                    value={annForm.category}
                    onChange={(e) => setAnnForm({ ...annForm, category: e.target.value })}
                    className="vc-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Priority</label>
                  <select
                    value={annForm.priority}
                    onChange={(e) => setAnnForm({ ...annForm, priority: e.target.value })}
                    className="vc-input"
                  >
                    <option value="Normal">Normal</option>
                    <option value="Important">Important</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Content (English) *</label>
                <textarea
                  rows={3}
                  required
                  value={annForm.content}
                  onChange={(e) => setAnnForm({ ...annForm, content: e.target.value })}
                  className="vc-input"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Content (Kannada - Optional)</label>
                <textarea
                  rows={2}
                  value={annForm.contentKn}
                  onChange={(e) => setAnnForm({ ...annForm, contentKn: e.target.value })}
                  className="vc-input"
                />
              </div>
              <button type="submit" className="w-full py-2.5 rounded-xl text-sm font-bold vc-btn-primary">
                Publish & Notify Vendors
              </button>
            </form>

            <div className="lg:col-span-7 vc-card p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#0F3D2E]">Published Notices</h2>
              <div className="space-y-3">
                {announcements.map((a) => (
                  <div key={a.announcementId} className="p-4 rounded-xl bg-[#FAF7F0] border border-[#E6DCC7]">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-xs font-bold text-[#14533C]">
                          {a.category} • {a.priority}
                        </span>
                        <h3 className="text-base font-bold text-[#0F3D2E] mt-0.5">{a.title}</h3>
                        <p className="text-xs text-slate-600 mt-1">{a.content}</p>
                      </div>
                      <button
                        onClick={() => handleDeleteAnnouncement(a.announcementId)}
                        className="p-2 rounded-lg text-[#991B1B] hover:bg-[#FEECEB]"
                        title="Delete announcement"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Support Requests */}
        {activeTab === 'support' && (
          <div className="vc-card p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#0F3D2E]">Vendor & Citizen Support Requests</h2>
            <div className="space-y-4">
              {tickets.map((tk) => {
                const draft = replyDrafts[tk.ticketId] || {
                  status: tk.status === 'Open' ? 'Resolved' : tk.status,
                  response: tk.adminResponse || '',
                };
                return (
                  <div key={tk.ticketId} className="p-5 rounded-2xl bg-[#FAF7F0] border border-[#E6DCC7] space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-mono text-xs font-bold text-[#0F3D2E]">{tk.ticketId}</span>
                        <span className="text-xs text-slate-500 ml-2">
                          • {tk.requesterName} ({tk.requesterContact})
                          {tk.vendorId ? ` • Vendor: ${tk.vendorId}` : ''}
                        </span>
                      </div>
                      <StatusBadge status={tk.status} />
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-[#14231D]">
                        [{tk.category}] {tk.subject}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1">{tk.message}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 pt-2">
                      <input
                        type="text"
                        value={draft.response}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({
                            ...prev,
                            [tk.ticketId]: { ...draft, response: e.target.value },
                          }))
                        }
                        placeholder="Write municipal response..."
                        className="md:col-span-7 vc-input text-xs"
                      />
                      <select
                        value={draft.status}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({
                            ...prev,
                            [tk.ticketId]: { ...draft, status: e.target.value },
                          }))
                        }
                        className="md:col-span-3 vc-input text-xs"
                      >
                        <option value="Open">Open</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                      <button
                        onClick={() => handleTicketReply(tk.ticketId)}
                        className="md:col-span-2 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold vc-btn-primary"
                      >
                        <Send className="w-3.5 h-3.5" /> Reply
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Inspect / Approve / Reject / Edit Modal */}
      {selectedVendor && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-[#E6DCC7] max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-[#0F3D2E] text-white px-6 py-4 flex items-center justify-between z-10">
              <div>
                <p className="font-mono text-xs text-[#A7F3D0]">{selectedVendor.vendorId}</p>
                <h2 className="text-lg font-extrabold">{selectedVendor.businessName}</h2>
              </div>
              <button
                onClick={() => setSelectedVendor(null)}
                className="p-1.5 rounded-lg hover:bg-white/15"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Top Details */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#F3EDE0]">
                <div className="flex items-center gap-3">
                  <StatusBadge status={selectedVendor.status} />
                  <span className="text-xs font-semibold text-slate-600">
                    Account: {selectedVendor.isActive === false ? 'Deactivated' : 'Active'}
                  </span>
                </div>
                <button
                  onClick={() => setEditMode((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold vc-btn-cream"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  {editMode ? 'Cancel Edit' : 'Edit Record'}
                </button>
              </div>

              {editMode ? (
                <form onSubmit={handleAdminEditSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#FAF7F0] p-4 rounded-xl border border-[#E6DCC7]">
                  <div>
                    <label className="block text-xs font-bold mb-1">Business Name</label>
                    <input
                      type="text"
                      value={editData.businessName}
                      onChange={(e) => setEditData({ ...editData, businessName: e.target.value })}
                      className="vc-input text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">Category</label>
                    <select
                      value={editData.category}
                      onChange={(e) => setEditData({ ...editData, category: e.target.value })}
                      className="vc-input text-sm"
                    >
                      {VENDOR_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">Locality</label>
                    <input
                      type="text"
                      value={editData.locality}
                      onChange={(e) => setEditData({ ...editData, locality: e.target.value })}
                      className="vc-input text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">City</label>
                    <input
                      type="text"
                      value={editData.city}
                      onChange={(e) => setEditData({ ...editData, city: e.target.value })}
                      className="vc-input text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold mb-1">Address</label>
                    <input
                      type="text"
                      value={editData.address}
                      onChange={(e) => setEditData({ ...editData, address: e.target.value })}
                      className="vc-input text-sm"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-xs font-bold">
                    <input
                      type="checkbox"
                      checked={editData.featured}
                      onChange={(e) => setEditData({ ...editData, featured: e.target.checked })}
                    />
                    Featured on Home Page
                  </label>
                  <div className="sm:col-span-2">
                    <MapLocationPicker
                      value={editData.coordinates}
                      onChange={(coords) => setEditData({ ...editData, coordinates: coords })}
                      addressQuery={[editData.address, editData.locality, editData.city]
                        .filter(Boolean)
                        .join(', ')}
                      heightClass="h-[230px]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <button type="submit" className="px-5 py-2 rounded-xl text-xs font-bold vc-btn-primary">
                      Save Record Changes
                    </button>
                  </div>
                </form>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 text-sm">
                  <div className="md:col-span-4">
                    <img
                      src={selectedVendor.photoUrl}
                      alt={selectedVendor.businessName}
                      className="w-full h-44 object-cover rounded-xl border border-[#E6DCC7]"
                    />
                  </div>
                  <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-[#FAF7F0]">
                      <span className="text-slate-500 block">Applicant</span>
                      <strong className="text-[#0F3D2E]">{selectedVendor.fullName}</strong>
                    </div>
                    <div className="p-3 rounded-xl bg-[#FAF7F0]">
                      <span className="text-slate-500 block">Contact</span>
                      <strong>+91 {selectedVendor.mobile} • {selectedVendor.email}</strong>
                    </div>
                    <div className="p-3 rounded-xl bg-[#FAF7F0]">
                      <span className="text-slate-500 block">Category</span>
                      <strong>{selectedVendor.category}</strong>
                    </div>
                    <div className="p-3 rounded-xl bg-[#FAF7F0]">
                      <span className="text-slate-500 block">Hours</span>
                      <strong>{selectedVendor.operatingHours}</strong>
                    </div>
                    <div className="sm:col-span-2 p-3 rounded-xl bg-[#FAF7F0]">
                      <span className="text-slate-500 block">Full Address</span>
                      <strong>
                        {selectedVendor.address}, {selectedVendor.locality}, {selectedVendor.city}
                      </strong>
                    </div>
                    <div className="sm:col-span-2 p-3 rounded-xl bg-[#FAF7F0]">
                      <span className="text-slate-500 block">Description</span>
                      <p className="text-slate-700 mt-0.5">{selectedVendor.description}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Private Uploaded Documents Inspection */}
              <div>
                <h3 className="text-sm font-bold text-[#0F3D2E] mb-3">
                  Uploaded Identity & Supporting Documents (Admin Only)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(selectedVendor.documents || []).map((doc, idx) => (
                    <div key={idx} className="p-3 rounded-xl border border-[#E6DCC7] bg-[#FAF7F0] space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="font-bold text-[#0F3D2E] truncate">{doc.name}</span>
                        <span className="text-slate-500">{doc.type}</span>
                      </div>
                      {doc.dataUrl?.startsWith('data:application/pdf') ? (
                        <a
                          href={doc.dataUrl}
                          download={doc.name}
                          className="inline-block text-xs font-bold text-[#14533C] underline"
                        >
                          Download PDF Document
                        </a>
                      ) : (
                        <img
                          src={doc.dataUrl}
                          alt={doc.name}
                          className="w-full h-40 object-contain bg-white rounded-lg border border-[#E6DCC7]"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Approval / Rejection / Missing Doc Actions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[#E6DCC7]">
                <div className="p-4 rounded-xl bg-[#FAF7F0] border border-[#E6DCC7] space-y-3">
                  <h4 className="text-xs font-bold uppercase text-[#0F3D2E]">
                    Application Decision
                  </h4>
                  <button
                    onClick={() => handleStatusDecision(selectedVendor.vendorId, 'Approved')}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold bg-[#0F5132] text-white hover:bg-[#14533C]"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Approve Application
                  </button>

                  <div className="space-y-2 pt-2 border-t border-[#E6DCC7]">
                    <textarea
                      rows={2}
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="Enter clear reason if rejecting (required for rejection)..."
                      className="vc-input text-xs"
                    />
                    <button
                      onClick={() => handleStatusDecision(selectedVendor.vendorId, 'Rejected')}
                      className="w-full inline-flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-bold bg-[#991B1B] text-white hover:opacity-90"
                    >
                      <XCircle className="w-4 h-4" />
                      Reject with Reason
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#FEF5DC]/60 border border-[#F3D88B] space-y-3">
                  <h4 className="text-xs font-bold uppercase text-[#854D0E] flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4" /> Request Missing Documents
                  </h4>
                  <textarea
                    rows={3}
                    value={missingNote}
                    onChange={(e) => setMissingNote(e.target.value)}
                    placeholder="e.g., Please upload a clear copy of your Ward Survey slip or FSSAI certificate."
                    className="vc-input text-xs"
                  />
                  <button
                    onClick={() => handleMissingDocNotice(selectedVendor.vendorId)}
                    className="w-full py-2 rounded-xl text-xs font-bold bg-[#854D0E] text-white hover:opacity-90"
                  >
                    Send Missing Document Notice
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
