import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  FileCheck2,
  Landmark,
  LocateFixed,
  MapPin,
  Megaphone,
  Search,
  ShieldCheck,
  Store,
  UserPlus,
  Utensils,
  Flower2,
  Sprout,
  Wrench,
  Apple,
  Palette,
} from 'lucide-react';
import { api } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import VendorCard from '../components/VendorCard';
import { VENDOR_CATEGORIES, translateCategory } from '../i18n/translations';

const CATEGORY_ICONS = {
  'Fresh Produce & Vegetables': Sprout,
  'Street Food & Beverages': Utensils,
  'Flowers & Pooja Items': Flower2,
  'Fruits & Juices': Apple,
  'Tailoring & Repair Services': Wrench,
  'Handicrafts & Pottery': Palette,
};

export default function HomePage() {
  const { lang, t } = useLanguage();
  const navigate = useNavigate();
  const [quickSearch, setQuickSearch] = useState('');
  const [quickCategory, setQuickCategory] = useState('All');
  const [stats, setStats] = useState({
    totalRegistered: 8,
    approvedVendors: 6,
    availableCategories: 6,
    activeZones: 6,
    categoryCounts: {},
  });
  const [featured, setFeatured] = useState([]);
  const [announcements, setAnnouncements] = useState([]);

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const qs = new URLSearchParams();
    if (quickSearch.trim()) qs.set('search', quickSearch.trim());
    if (quickCategory !== 'All') qs.set('category', quickCategory);
    navigate(`/find-vendors${qs.toString() ? `?${qs.toString()}` : ''}`);
  };

  useEffect(() => {
    api.getPublicStats().then(setStats).catch(() => {});
    api.getPublicVendors({ featured: true }).then((res) => setFeatured(res.vendors || [])).catch(() => {});
    api.getAnnouncements().then((res) => setAnnouncements((res.announcements || []).slice(0, 3))).catch(() => {});
  }, []);

  const stepIcons = [UserPlus, FileCheck2, MapPin, ShieldCheck];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-[#0F3D2E] text-white overflow-hidden">
        <div
          className="absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 25%, #A7F3D0 0%, transparent 45%), radial-gradient(circle at 85% 75%, #FDE68A 0%, transparent 40%)',
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6 animate-fade-up">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-[#D9F99D]">
                <Landmark className="w-4 h-4" />
                <span>{t.hero.badge}</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.15] text-white">
                {t.hero.title}
              </h1>

              <p className="text-base sm:text-lg text-[#D5E5DD] leading-relaxed max-w-2xl">
                {t.hero.subtitle}
              </p>

              <div className="flex flex-wrap gap-3.5 pt-2">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#FAF7F0] text-[#0F3D2E] font-bold text-sm sm:text-base hover:bg-white shadow-lg transition-all"
                >
                  <UserPlus className="w-5 h-5" />
                  {t.hero.registerBtn}
                </Link>
                <Link
                  to="/find-vendors"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#14533C] text-white border border-white/25 font-bold text-sm sm:text-base hover:bg-[#1B6B4D] transition-all"
                >
                  <Search className="w-5 h-5" />
                  {t.hero.findBtn}
                </Link>
                <Link
                  to="/find-vendors?nearMe=1&view=split"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/10 text-white border border-white/25 font-bold text-sm sm:text-base hover:bg-white/20 transition-all"
                >
                  <LocateFixed className="w-5 h-5 text-[#A7F3D0]" />
                  {t.hero.nearMeBtn}
                </Link>
              </div>

              {/* Quick Search Bar */}
              <form
                onSubmit={handleQuickSearch}
                className="bg-white/95 backdrop-blur-sm rounded-2xl p-2 flex flex-col sm:flex-row gap-2 shadow-xl border border-white/20 max-w-2xl"
              >
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={quickSearch}
                    onChange={(e) => setQuickSearch(e.target.value)}
                    placeholder={t.hero.searchPlaceholder}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl text-sm text-[#14231D] bg-transparent focus:outline-none"
                  />
                </div>
                <select
                  value={quickCategory}
                  onChange={(e) => setQuickCategory(e.target.value)}
                  className="px-3 py-2.5 rounded-xl text-xs font-semibold text-[#0F3D2E] bg-[#F3EDE0] border border-[#E6DCC7] focus:outline-none"
                  aria-label="Quick search category"
                >
                  <option value="All">{t.directory.allCategories}</option>
                  {VENDOR_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-sm font-bold vc-btn-primary shrink-0"
                >
                  {t.hero.searchBtn}
                </button>
              </form>

              <div className="pt-2 flex flex-wrap items-center gap-5 text-xs text-[#BCE0CE]">
                <span className="inline-flex items-center gap-1.5">
                  <BadgeCheck className="w-4 h-4 text-[#86EFAC]" />
                  {t.hero.instantId}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <BadgeCheck className="w-4 h-4 text-[#86EFAC]" />
                  {t.hero.realtimeTrack}
                </span>
                <Link to="/login" className="underline hover:text-white font-semibold">
                  {t.hero.trackBtn} →
                </Link>
              </div>
            </div>

            {/* Right Civic Summary Card */}
            <div className="lg:col-span-5">
              <div className="bg-[#FAF7F0] text-[#14231D] rounded-2xl p-6 sm:p-7 shadow-2xl border border-[#E6DCC7]">
                <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#E6DCC7]">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#14533C]">
                      {t.hero.snapshot}
                    </p>
                    <h2 className="text-lg font-extrabold text-[#0F3D2E]">
                      {t.hero.portalStats}
                    </h2>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-[#0F3D2E] text-white flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-[#D9F99D]" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  <div className="p-4 rounded-xl bg-white border border-[#E6DCC7]">
                    <p className="text-2xl sm:text-3xl font-extrabold text-[#0F3D2E]">
                      {stats.totalRegistered}
                    </p>
                    <p className="text-xs font-semibold text-slate-600 mt-1">{t.stats.registered}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-white border border-[#E6DCC7]">
                    <p className="text-2xl sm:text-3xl font-extrabold text-[#14533C]">
                      {stats.approvedVendors}
                    </p>
                    <p className="text-xs font-semibold text-slate-600 mt-1">{t.stats.approved}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-white border border-[#E6DCC7]">
                    <p className="text-2xl sm:text-3xl font-extrabold text-[#0F3D2E]">
                      {stats.availableCategories}
                    </p>
                    <p className="text-xs font-semibold text-slate-600 mt-1">{t.stats.categories}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-white border border-[#E6DCC7]">
                    <p className="text-2xl sm:text-3xl font-extrabold text-[#0F3D2E]">
                      {stats.activeZones}
                    </p>
                    <p className="text-xs font-semibold text-slate-600 mt-1">{t.stats.zones}</p>
                  </div>
                </div>

                {announcements.length > 0 && (
                  <div className="mt-5 pt-4 border-t border-[#E6DCC7]">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#0F3D2E] mb-2">
                      <Megaphone className="w-4 h-4 text-[#B47B1B]" />
                      <span>{t.hero.latestBulletin}</span>
                    </div>
                    <p className="text-xs font-semibold text-[#14231D]">
                      {lang === 'kn' && announcements[0].titleKn
                        ? announcements[0].titleKn
                        : announcements[0].title}
                    </p>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                      {lang === 'kn' && announcements[0].contentKn
                        ? announcements[0].contentKn
                        : announcements[0].content}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-[#FAF7F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F3D2E]">
              {t.howItWorks.title}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2">{t.howItWorks.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {t.howItWorks.steps.map((step, idx) => {
              const Icon = stepIcons[idx] || ShieldCheck;
              return (
                <div key={step.title} className="vc-card p-6 flex flex-col">
                  <div className="w-12 h-12 rounded-xl bg-[#F3EDE0] border border-[#E6DCC7] text-[#0F3D2E] flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-[#0F3D2E] mb-2">{step.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="py-16 bg-white border-y border-[#E6DCC7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F3D2E]">
                {t.categoriesSection.title}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-1.5">
                {t.categoriesSection.subtitle}
              </p>
            </div>
            <Link
              to="/find-vendors"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#14533C] hover:underline"
            >
              {t.categoriesSection.exploreAll}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {VENDOR_CATEGORIES.slice(0, 6).map((cat) => {
              const Icon = CATEGORY_ICONS[cat] || Store;
              const count = stats.categoryCounts?.[cat] || 0;
              return (
                <Link
                  key={cat}
                  to={`/find-vendors?category=${encodeURIComponent(cat)}`}
                  className="group p-5 rounded-2xl bg-[#FAF7F0] border border-[#E6DCC7] hover:border-[#14533C] hover:bg-white transition-all flex items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#0F3D2E] text-[#D9F99D] flex items-center justify-center group-hover:scale-105 transition-transform">
                      <Icon className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-[#0F3D2E]">
                        {translateCategory(cat, lang)}
                      </h3>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {count} {count === 1 ? t.categoriesSection.stallSingular : t.categoriesSection.stallPlural}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#14533C] opacity-60 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Vendors */}
      <section className="py-16 bg-[#FAF7F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F3D2E]">
                {t.featuredSection.title}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-1.5">
                {t.featuredSection.subtitle}
              </p>
            </div>
            <Link
              to="/find-vendors"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold vc-btn-cream"
            >
              {t.featuredSection.viewDirectory}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featured.map((v) => (
              <VendorCard key={v.vendorId} vendor={v} />
            ))}
          </div>
        </div>
      </section>

      {/* Government Support Information */}
      <section className="py-16 bg-white border-t border-[#E6DCC7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-[#0F3D2E] text-white p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#D9F99D] text-xs font-semibold">
                <Landmark className="w-3.5 h-3.5" />
                {t.govSupportSection.badge}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold">{t.govSupportSection.title}</h2>
              <p className="text-sm sm:text-base text-[#D5E5DD] leading-relaxed">
                {t.govSupportSection.desc}
              </p>
              <p className="text-xs text-[#FDE68A] bg-black/20 border border-white/15 rounded-xl px-4 py-2.5">
                {t.govSupportSection.disclaimer}
              </p>
            </div>
            <div className="lg:col-span-4 flex lg:justify-end">
              <Link
                to="/schemes"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#FAF7F0] text-[#0F3D2E] font-bold text-sm hover:bg-white shadow-lg transition-all"
              >
                {t.govSupportSection.cta}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
