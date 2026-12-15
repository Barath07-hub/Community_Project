import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  FileText,
  Landmark,
  Megaphone,
  ArrowRight,
  ExternalLink,
  Search,
  Sparkles,
} from 'lucide-react';
import { api } from '../services/api';
import { useLanguage } from '../context/LanguageContext';

export default function SchemesPage() {
  const { lang } = useLanguage();
  const [schemes, setSchemes] = useState([]);
  const [disclaimer, setDisclaimer] = useState('');
  const [announcements, setAnnouncements] = useState([]);
  const [selectedBadge, setSelectedBadge] = useState('All');
  const [query, setQuery] = useState('');

  useEffect(() => {
    api
      .getSchemes()
      .then((res) => {
        setSchemes(res.schemes || []);
        setDisclaimer(res.disclaimer || '');
      })
      .catch(() => {});
    api
      .getAnnouncements()
      .then((res) => setAnnouncements(res.announcements || []))
      .catch(() => {});
  }, []);

  const badges = useMemo(() => {
    const unique = Array.from(new Set(schemes.map((s) => s.badge).filter(Boolean)));
    return ['All', ...unique];
  }, [schemes]);

  const filteredSchemes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return schemes.filter((s) => {
      if (selectedBadge !== 'All' && s.badge !== selectedBadge) return false;
      if (q) {
        const hay = `${s.title} ${s.titleKn || ''} ${s.summary} ${s.badge} ${(s.highlights || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [schemes, selectedBadge, query]);

  const procedures = [
    {
      step: 'Step 1',
      title: 'Prepare Identity & Locality Documents',
      desc: 'Keep a clear scan/photo of your Aadhaar, Voter ID, or Ward Vending Survey slip along with a recent photo of your stall.',
    },
    {
      step: 'Step 2',
      title: 'Submit Digital Registry Application',
      desc: 'Fill out the VendorConnect registration form to generate your unique Vendor ID (e.g., VC-BLR-2026-XXXX).',
    },
    {
      step: 'Step 3',
      title: 'Municipal Field & Document Verification',
      desc: 'Town Vending Officers review your zone compliance and documents, updating your status to Approved or requesting clarifications.',
    },
    {
      step: 'Step 4',
      title: 'Apply on Official Government Portals',
      desc: 'With your Certificate of Vending (CoV) or ULB Letter of Recommendation ready, apply directly via official portals (PM SVANidhi, PM Vishwakarma, FoSCoS) or nearby CSCs.',
    },
  ];

  const guidelines = [
    'Maintain a 1.5-meter clear pedestrian walkway beside your vending cart or stall.',
    'Keep separate covered bins for wet and dry waste at all food and produce stalls.',
    'Display your VendorConnect ID card visibly during operating hours.',
    'Avoid blocking fire hydrants, hospital gates, school entrances, or traffic junctions.',
  ];

  return (
    <div className="py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F3EDE0] border border-[#E6DCC7] text-xs font-bold text-[#0F3D2E] mb-3">
              <Landmark className="w-4 h-4" />
              {lang === 'kn'
                ? 'ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು ಮತ್ತು ನಗರಸಭೆ ಮಾರ್ಗದರ್ಶಿ (2026)'
                : 'Government Schemes & Municipal Information (2026)'}
            </span>
            <h1 className="text-3xl font-extrabold text-[#0F3D2E]">
              {lang === 'kn'
                ? 'ಬೀದಿ ವ್ಯಾಪಾರಿಗಳ ಕಲ್ಯಾಣ ಯೋಜನೆಗಳು ಮತ್ತು ಮಾರ್ಗಸೂಚಿಗಳು'
                : 'Street Vendor Welfare Schemes, Requirements & Guidelines'}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-3xl">
              Updated 2025–2026 reference on restructured PM SVANidhi micro-credit (extended till March 2030), UPI RuPay Credit Card, SVANidhi se Samriddhi, PM Vishwakarma, DAY-NULM, and FSSAI registration.
            </p>
          </div>
        </div>

        {/* Important Notice */}
        <div className="rounded-2xl bg-[#FEF5DC] border border-[#F3D88B] p-5 flex items-start gap-3.5 text-[#713F12]">
          <AlertTriangle className="w-6 h-6 shrink-0 mt-0.5 text-[#B47B1B]" />
          <div className="text-sm leading-relaxed">
            <strong className="block font-bold mb-0.5">Important Reference Notice</strong>
            {disclaimer ||
              'Reference Information Only: Registering on VendorConnect does not determine government eligibility or submit an application to any government department. Use the Official Portal links below to apply.'}
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="vc-card p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {badges.map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setSelectedBadge(b)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                  selectedBadge === b
                    ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]'
                    : 'bg-[#FAF7F0] text-[#0F3D2E] border-[#E6DCC7] hover:bg-white'
                }`}
              >
                {b}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter schemes (e.g. RuPay, FSSAI)..."
              className="vc-input pl-9 py-2 text-xs"
            />
          </div>
        </div>

        {/* Schemes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredSchemes.map((s) => (
            <div key={s.id} className="vc-card p-6 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#E7F5EE] text-[#0F5132]">
                      {s.badge}
                    </span>
                    {s.lastUpdated && (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#F3EDE0] text-[#0F3D2E]">
                        {s.lastUpdated}
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-mono text-slate-400">{s.id}</span>
                </div>

                <h2 className="text-lg font-extrabold text-[#0F3D2E]">
                  {lang === 'kn' && s.titleKn ? s.titleKn : s.title}
                </h2>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  {lang === 'kn' && s.summaryKn ? s.summaryKn : s.summary}
                </p>

                {Array.isArray(s.highlights) && s.highlights.length > 0 && (
                  <div className="mt-3.5 flex flex-wrap gap-1.5">
                    {s.highlights.map((h) => (
                      <span
                        key={h}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0F3D2E]/5 border border-[#E6DCC7] text-[11px] font-bold text-[#0F3D2E]"
                      >
                        <Sparkles className="w-3 h-3 text-[#14533C]" />
                        {h}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-4 p-3.5 rounded-xl bg-[#FAF7F0] border border-[#E6DCC7] text-xs space-y-2">
                  <p>
                    <strong className="text-[#0F3D2E]">Eligibility & Context:</strong>{' '}
                    <span className="text-slate-600">{s.eligibilityInfo}</span>
                  </p>
                  <div>
                    <strong className="text-[#0F3D2E] block mb-1">Typical Documents Needed:</strong>
                    <ul className="space-y-1">
                      {(s.documentsRequired || []).map((doc) => (
                        <li key={doc} className="flex items-center gap-1.5 text-slate-700">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#14533C] shrink-0" />
                          <span>{doc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#F3EDE0] flex flex-wrap items-center justify-between gap-3">
                <p className="text-[11px] font-semibold text-[#854D0E] flex-1">
                  {s.officialNote}
                </p>
                {s.officialUrl && (
                  <a
                    href={s.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold vc-btn-primary shrink-0"
                  >
                    Official Portal
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Registration Procedure & Municipal Guidelines */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 vc-card p-6 sm:p-7">
            <div className="flex items-center gap-2 mb-5">
              <ClipboardList className="w-5 h-5 text-[#14533C]" />
              <h2 className="text-xl font-bold text-[#0F3D2E]">Registration Procedure</h2>
            </div>
            <div className="space-y-4">
              {procedures.map((p) => (
                <div key={p.step} className="flex gap-4">
                  <span className="px-2.5 py-1 h-fit rounded-lg bg-[#0F3D2E] text-white text-xs font-bold shrink-0">
                    {p.step}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-[#0F3D2E]">{p.title}</h3>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{p.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold vc-btn-primary"
              >
                Start Vendor Registration <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="vc-card p-6">
              <div className="flex items-center gap-2 mb-4">
                <FileText className="w-5 h-5 text-[#14533C]" />
                <h2 className="text-lg font-bold text-[#0F3D2E]">Municipal Vending Guidelines</h2>
              </div>
              <ul className="space-y-3 text-sm text-slate-700">
                {guidelines.map((g) => (
                  <li key={g} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#14533C] shrink-0 mt-0.5" />
                    <span>{g}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="vc-card p-6 bg-[#FAF7F0]">
              <div className="flex items-center gap-2 mb-4">
                <Megaphone className="w-5 h-5 text-[#B47B1B]" />
                <h2 className="text-lg font-bold text-[#0F3D2E]">Important Municipal Notices</h2>
              </div>
              <div className="space-y-3">
                {announcements.map((a) => (
                  <div key={a.announcementId} className="p-3.5 rounded-xl bg-white border border-[#E6DCC7]">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-bold text-[#14533C]">{a.category}</span>
                      <span className="text-[11px] text-slate-400">
                        {new Date(a.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-[#0F3D2E]">
                      {lang === 'kn' && a.titleKn ? a.titleKn : a.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1">
                      {lang === 'kn' && a.contentKn ? a.contentKn : a.content}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
