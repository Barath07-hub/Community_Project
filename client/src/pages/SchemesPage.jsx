import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  FileText,
  Landmark,
  Megaphone,
  ArrowRight,
} from 'lucide-react';
import { api } from '../services/api';
import { useLanguage } from '../context/LanguageContext';

export default function SchemesPage() {
  const { lang } = useLanguage();
  const [schemes, setSchemes] = useState([]);
  const [disclaimer, setDisclaimer] = useState('');
  const [announcements, setAnnouncements] = useState([]);

  useEffect(() => {
    api.getSchemes().then((res) => {
      setSchemes(res.schemes || []);
      setDisclaimer(res.disclaimer || '');
    }).catch(() => {});
    api.getAnnouncements().then((res) => setAnnouncements(res.announcements || [])).catch(() => {});
  }, []);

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
      title: 'Explore Official Government Portals',
      desc: 'With your municipal reference details ready, visit official government/bank centers to check actual eligibility for welfare schemes.',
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
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F3EDE0] border border-[#E6DCC7] text-xs font-bold text-[#0F3D2E] mb-3">
            <Landmark className="w-4 h-4" />
            {lang === 'kn' ? 'ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು ಮತ್ತು ನಗರಸಭೆ ಮಾರ್ಗದರ್ಶಿ' : 'Government Schemes & Municipal Information'}
          </span>
          <h1 className="text-3xl font-extrabold text-[#0F3D2E]">
            {lang === 'kn'
              ? 'ಬೀದಿ ವ್ಯಾಪಾರಿಗಳ ಕಲ್ಯಾಣ ಯೋಜನೆಗಳು ಮತ್ತು ಮಾರ್ಗಸೂಚಿಗಳು'
              : 'Street Vendor Welfare Schemes, Requirements & Guidelines'}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-3xl">
            Structured educational reference on financial assistance initiatives, municipal vending zone rules, documentation requirements, and registration procedures.
          </p>
        </div>

        {/* Mandatory Demonstration Disclaimer */}
        <div className="rounded-2xl bg-[#FEF5DC] border border-[#F3D88B] p-5 flex items-start gap-3.5 text-[#713F12]">
          <AlertTriangle className="w-6 h-6 shrink-0 mt-0.5 text-[#B47B1B]" />
          <div className="text-sm leading-relaxed">
            <strong className="block font-bold mb-0.5">Important Demonstration Notice</strong>
            {disclaimer ||
              'Demonstration Information Only: All scheme summaries on this page are sample informational resources. Registering on VendorConnect does not determine government eligibility or submit an application to any government department.'}
          </div>
        </div>

        {/* Schemes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {schemes.map((s) => (
            <div key={s.id} className="vc-card p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#E7F5EE] text-[#0F5132]">
                    {s.badge}
                  </span>
                  <span className="text-xs font-mono text-slate-400">{s.id}</span>
                </div>
                <h2 className="text-lg font-extrabold text-[#0F3D2E]">
                  {lang === 'kn' && s.titleKn ? s.titleKn : s.title}
                </h2>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  {lang === 'kn' && s.summaryKn ? s.summaryKn : s.summary}
                </p>

                <div className="mt-4 p-3.5 rounded-xl bg-[#FAF7F0] border border-[#E6DCC7] text-xs space-y-2">
                  <p>
                    <strong className="text-[#0F3D2E]">Reference Context:</strong>{' '}
                    <span className="text-slate-600">{s.eligibilityInfo}</span>
                  </p>
                  <div>
                    <strong className="text-[#0F3D2E] block mb-1">Typical Documents Needed:</strong>
                    <ul className="space-y-1">
                      {s.documentsRequired.map((doc) => (
                        <li key={doc} className="flex items-center gap-1.5 text-slate-700">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#14533C] shrink-0" />
                          <span>{doc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <p className="mt-4 pt-3 border-t border-[#F3EDE0] text-[11px] font-semibold text-[#854D0E]">
                {s.officialNote}
              </p>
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
