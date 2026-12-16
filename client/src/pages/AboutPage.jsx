import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Users, Store, Landmark, CheckCircle2, ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function AboutPage() {
  const { t } = useLanguage();
  const icons = [Store, Users, Landmark];
  const portals = t.about.portals.map((p, idx) => ({
    ...p,
    icon: icons[idx] || ShieldCheck,
  }));

  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F3EDE0] border border-[#E6DCC7] text-xs font-bold text-[#0F3D2E] mb-4">
            <ShieldCheck className="w-4 h-4" />
            {t.about.badge}
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F3D2E] leading-tight">
            {t.about.title}
          </h1>
          <p className="text-base text-slate-600 mt-4 leading-relaxed">
            {t.about.subtitle}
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
                {t.about.privacyTitle}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed mb-4">
                {t.about.privacyBody1} <strong>{t.about.privacyApproved}</strong>{' '}
                {t.about.privacyBody2}
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold vc-btn-primary"
                >
                  {t.about.registerCta}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/find-vendors"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold vc-btn-cream"
                >
                  {t.about.browseCta}
                </Link>
              </div>
            </div>
            <div className="rounded-2xl bg-[#FAF7F0] border border-[#E6DCC7] p-6 space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-[#E6DCC7]">
                <span className="font-semibold text-[#0F3D2E]">{t.about.stackFrontend}</span>
                <span className="text-slate-600">React.js + Tailwind CSS</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#E6DCC7]">
                <span className="font-semibold text-[#0F3D2E]">{t.about.stackBackend}</span>
                <span className="text-slate-600">Node.js + Express.js</span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#E6DCC7]">
                <span className="font-semibold text-[#0F3D2E]">{t.about.stackDb}</span>
                <span className="text-slate-600">{t.about.stackDbVal}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="font-semibold text-[#0F3D2E]">{t.about.stackLang}</span>
                <span className="text-slate-600">{t.about.stackLangVal}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
