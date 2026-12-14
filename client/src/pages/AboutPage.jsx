import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Users, Store, Landmark, CheckCircle2, ArrowRight } from 'lucide-react';

export default function AboutPage() {
  const portals = [
    {
      icon: Store,
      title: '1. Street Vendors',
      points: [
        'Submit digital business registration with photo and identity documents.',
        'Receive a unique VendorConnect ID immediately upon submission.',
        'Track application status (Pending, Approved, Rejected) in real time.',
        'Manage public directory visibility, view notifications, and submit support requests.',
      ],
    },
    {
      icon: Users,
      title: '2. Citizens & Customers',
      points: [
        'Discover municipal-verified local street vendors in your neighborhood.',
        'Search by shop name, vendor name, trade category, or city/locality.',
        'Inspect operating hours, contact numbers, and interactive vending zone maps.',
        'Support local livelihoods with confidence and transparency.',
      ],
    },
    {
      icon: Landmark,
      title: '3. Municipal Administrators',
      points: [
        'Review pending applications and inspect private identity documents securely.',
        'Approve applications or reject with actionable, clear feedback reasons.',
        'Publish bilingual municipal announcements and respond to vendor support tickets.',
        'Monitor live registry analytics and category breakdowns.',
      ],
    },
  ];

  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F3EDE0] border border-[#E6DCC7] text-xs font-bold text-[#0F3D2E] mb-4">
            <ShieldCheck className="w-4 h-4" />
            About VendorConnect
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F3D2E] leading-tight">
            Building a Dignified, Transparent Digital Identity for Urban Street Vendors
          </h1>
          <p className="text-base text-slate-600 mt-4 leading-relaxed">
            Street vendors form the backbone of neighborhood food security and daily urban convenience, yet often lack formal digital visibility and streamlined municipal communication. VendorConnect bridges that gap with a unified community registry portal.
          </p>
        </div>

        {/* Three Stakeholder Portals */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {portals.map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.title} className="vc-card p-6 sm:p-7 flex flex-col">
                <div className="w-12 h-12 rounded-xl bg-[#0F3D2E] text-[#D9F99D] flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-bold text-[#0F3D2E] mb-4">{p.title}</h2>
                <ul className="space-y-3 text-sm text-slate-600">
                  {p.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#14533C] shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* Civic Standards & Privacy */}
        <div className="vc-card p-7 sm:p-10 bg-white">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <h2 className="text-2xl font-extrabold text-[#0F3D2E] mb-3">
                Privacy, Role Separation & Verification Integrity
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed mb-4">
                VendorConnect strictly separates public directory data from private municipal verification records. Only applications reviewed and marked <strong>Approved</strong> by a Municipal Administrator appear in the public customer directory. Uploaded identity documents remain accessible solely to the applicant and authorized municipal officers.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold vc-btn-primary"
                >
                  Register as a Vendor
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/find-vendors"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold vc-btn-cream"
                >
                  Browse Verified Directory
                </Link>
              </div>
            </div>
            <div className="rounded-2xl bg-[#FAF7F0] border border-[#E6DCC7] p-6 space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-[#E6DCC7]">
                <span className="font-semibold text-[#0F3D2E]">Frontend Stack</span>
                <span className="text-slate-600">React.js + Tailwind CSS</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#E6DCC7]">
                <span className="font-semibold text-[#0F3D2E]">Backend REST API</span>
                <span className="text-slate-600">Node.js + Express.js</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#E6DCC7]">
                <span className="font-semibold text-[#0F3D2E]">Data Persistence</span>
                <span className="text-slate-600">MongoDB-Ready + Local JSON Store</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="font-semibold text-[#0F3D2E]">Language Support</span>
                <span className="text-slate-600">English & ಕನ್ನಡ (Kannada)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
