import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Phone, Mail, MapPin, Send, Search, LifeBuoy, CheckCircle2 } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';

export default function ContactSupportPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [searchParams] = useSearchParams();

  const [form, setForm] = useState({
    requesterName: user?.name || '',
    requesterContact: user?.email || '',
    vendorId: searchParams.get('vendorId') || (user?.role === 'vendor' ? user.id : ''),
    category: searchParams.get('category') || 'General Question',
    subject: searchParams.get('subject') || '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState(null);

  const [lookupId, setLookupId] = useState('');
  const [trackedTickets, setTrackedTickets] = useState([]);
  const [lookupMsg, setLookupMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.createSupportTicket(form);
      setSubmittedTicket(res.ticket);
      setLookupId(res.ticket.ticketId);
      setTrackedTickets([res.ticket]);
      setForm((prev) => ({ ...prev, subject: '', message: '' }));
      addToast(`Support ticket ${res.ticket.ticketId} submitted!`);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrack = async (e) => {
    e.preventDefault();
    setLookupMsg('');
    if (!lookupId.trim()) return;
    try {
      const res = await api.getSupportTickets(lookupId.trim());
      setTrackedTickets(res.tickets || []);
      if (!res.tickets?.length) setLookupMsg(`No ticket found with ID "${lookupId.trim()}".`);
    } catch (err) {
      setLookupMsg(err.message);
    }
  };

  return (
    <div className="py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F3EDE0] border border-[#E6DCC7] text-xs font-bold text-[#0F3D2E] mb-3">
            <LifeBuoy className="w-4 h-4" />
            Help & Grievance Redressal Desk
          </span>
          <h1 className="text-3xl font-extrabold text-[#0F3D2E]">Contact & Support Center</h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5 max-w-2xl">
            Submit complaints, ask registration questions, report technical problems, or track your existing municipal support request.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Submit Support Ticket Form */}
          <div className="lg:col-span-7 vc-card p-6 sm:p-8">
            <h2 className="text-xl font-bold text-[#0F3D2E] mb-5">Submit a Support Request</h2>

            {submittedTicket && (
              <div className="mb-5 p-4 rounded-xl bg-[#E7F5EE] border border-[#B7DFCB] text-[#0F5132] text-sm flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Ticket Logged: {submittedTicket.ticketId}</p>
                  <p className="text-xs mt-0.5">
                    Save this Ticket ID to track municipal officer responses below.
                  </p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#14231D] mb-1.5">Your Name *</label>
                  <input
                    type="text"
                    required
                    value={form.requesterName}
                    onChange={(e) => setForm({ ...form, requesterName: e.target.value })}
                    placeholder="Full Name"
                    className="vc-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#14231D] mb-1.5">
                    Email or Mobile Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.requesterContact}
                    onChange={(e) => setForm({ ...form, requesterContact: e.target.value })}
                    placeholder="Mobile or email"
                    className="vc-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#14231D] mb-1.5">
                    Request Category *
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="vc-input"
                  >
                    <option value="General Question">General Question</option>
                    <option value="Registration Issue">Registration Issue</option>
                    <option value="Document Update">Document Update</option>
                    <option value="Zone Allocation">Zone Allocation</option>
                    <option value="Complaint">Complaint</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#14231D] mb-1.5">
                    Vendor ID (Optional)
                  </label>
                  <input
                    type="text"
                    value={form.vendorId}
                    onChange={(e) => setForm({ ...form, vendorId: e.target.value })}
                    placeholder="e.g., VC-BLR-2026-1007"
                    className="vc-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#14231D] mb-1.5">Subject *</label>
                <input
                  type="text"
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="Brief summary of your question or issue"
                  className="vc-input"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#14231D] mb-1.5">
                  Detailed Description *
                </label>
                <textarea
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Describe your request clearly so the Municipal Support Officer can assist..."
                  className="vc-input"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold vc-btn-primary disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Submitting...' : 'Submit Support Request'}
              </button>
            </form>
          </div>

          {/* Track Ticket + Contact Details */}
          <div className="lg:col-span-5 space-y-6">
            <div className="vc-card p-6">
              <h2 className="text-lg font-bold text-[#0F3D2E] mb-2">Track Support Ticket Status</h2>
              <p className="text-xs text-slate-600 mb-4">
                Enter your Ticket ID (try sample <span className="font-mono font-bold">SUP-2026-401</span> or{' '}
                <span className="font-mono font-bold">SUP-2026-402</span>) to check status and admin replies.
              </p>

              <form onSubmit={handleTrack} className="flex gap-2">
                <input
                  type="text"
                  value={lookupId}
                  onChange={(e) => setLookupId(e.target.value)}
                  placeholder="Enter Ticket ID (e.g. SUP-2026-401)"
                  className="vc-input text-sm"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-sm font-bold vc-btn-primary shrink-0"
                >
                  <Search className="w-4 h-4" />
                </button>
              </form>

              {lookupMsg && <p className="text-xs text-[#991B1B] mt-3">{lookupMsg}</p>}

              <div className="mt-4 space-y-3">
                {trackedTickets.map((tk) => (
                  <div key={tk.ticketId} className="p-4 rounded-xl bg-[#FAF7F0] border border-[#E6DCC7] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-[#0F3D2E]">{tk.ticketId}</span>
                      <StatusBadge status={tk.status} />
                    </div>
                    <h3 className="text-sm font-bold text-[#14231D]">{tk.subject}</h3>
                    <p className="text-xs text-slate-600">{tk.message}</p>
                    {tk.adminResponse && (
                      <div className="p-3 rounded-lg bg-white border border-[#B7DFCB] text-xs">
                        <span className="font-bold text-[#0F5132] block mb-0.5">
                          Municipal Response ({tk.respondedBy}):
                        </span>
                        <span className="text-slate-700">{tk.adminResponse}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="vc-card p-6 bg-[#0F3D2E] text-white space-y-4">
              <h2 className="text-lg font-bold">Municipal Support Helpline</h2>
              <div className="space-y-3 text-sm text-[#D5E5DD]">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#86EFAC] shrink-0 mt-0.5" />
                  <span>Urban Street Vending Cell, Civic Center Annexe, Bengaluru - 560001</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-[#86EFAC] shrink-0" />
                  <span>1800-425-0199 (Mon - Sat, 9:00 AM - 6:00 PM)</span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-[#86EFAC] shrink-0" />
                  <span>support@vendorconnect.gov.demo</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
