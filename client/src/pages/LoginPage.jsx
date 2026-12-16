import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ShieldCheck, Store, Landmark, AlertCircle, KeyRound, ArrowRight } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';

export default function LoginPage() {
  const { t } = useLanguage();
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'admin' ? 'admin' : 'vendor';

  const [tab, setTab] = useState(initialTab);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { saveSession } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (tab === 'vendor') {
        const res = await api.vendorLogin(identifier, password);
        saveSession(res.token, res.user, res.vendor);
        addToast(`Welcome back, ${res.user.name}!`);
        navigate('/vendor/dashboard');
      } else {
        const res = await api.adminLogin(identifier, password);
        saveSession(res.token, res.user);
        addToast(`Signed in as ${res.user.name}`);
        navigate('/admin/dashboard');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (roleTab, demoId, demoPass) => {
    setTab(roleTab);
    setIdentifier(demoId);
    setPassword(demoPass);
    setError('');
  };

  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Login Card */}
        <div className="lg:col-span-7 vc-card p-6 sm:p-8">
          <div className="flex items-center gap-2.5 mb-6">
            <div className="w-10 h-10 rounded-xl bg-[#0F3D2E] text-[#D9F99D] flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-[#0F3D2E]">{t.loginPage.title}</h1>
              <p className="text-xs text-slate-500">{t.loginPage.subtitle}</p>
            </div>
          </div>

          {/* Role Tabs */}
          <div className="grid grid-cols-2 gap-2 p-1.5 rounded-xl bg-[#F3EDE0] border border-[#E6DCC7] mb-6">
            <button
              type="button"
              onClick={() => {
                setTab('vendor');
                setError('');
              }}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-bold transition-colors ${
                tab === 'vendor' ? 'bg-[#0F3D2E] text-white shadow-sm' : 'text-[#0F3D2E] hover:bg-white/60'
              }`}
            >
              <Store className="w-4 h-4" />
              {t.loginPage.vendorTab}
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('admin');
                setError('');
              }}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-bold transition-colors ${
                tab === 'admin' ? 'bg-[#0F3D2E] text-white shadow-sm' : 'text-[#0F3D2E] hover:bg-white/60'
              }`}
            >
              <Landmark className="w-4 h-4" />
              {t.loginPage.adminTab}
            </button>
          </div>

          {error && (
            <div className="mb-5 rounded-xl bg-[#FEECEB] border border-[#F7C2BE] text-[#991B1B] px-4 py-3 text-sm flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#14231D] mb-1.5">
                {tab === 'vendor' ? t.loginPage.vendorIdLabel : t.loginPage.adminEmailLabel}
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={
                  tab === 'vendor'
                    ? 'e.g., lakshmi@vendor.demo or VC-BLR-2026-1001'
                    : 'admin@vendorconnect.gov.in'
                }
                className="vc-input"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#14231D] mb-1.5">
                {t.loginPage.passwordLabel}
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.loginPage.passwordPlaceholder}
                className="vc-input"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl text-sm font-bold vc-btn-primary disabled:opacity-60"
            >
              {loading
                ? t.loginPage.signingIn
                : tab === 'vendor'
                ? t.loginPage.vendorSubmit
                : t.loginPage.adminSubmit}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#F3EDE0] flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-slate-600">{t.loginPage.newVendor}</span>
            <Link
              to="/register"
              className="inline-flex items-center gap-1 font-bold text-[#14533C] hover:underline"
            >
              {t.loginPage.registerNow} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Demo Credentials Box for Evaluation */}
        <div className="lg:col-span-5 space-y-4">
          <div className="vc-card p-6 bg-[#FAF7F0]">
            <div className="flex items-center gap-2 text-[#0F3D2E] font-bold text-sm mb-3">
              <KeyRound className="w-4 h-4 text-[#14533C]" />
              <span>{t.loginPage.demoTitle}</span>
            </div>
            <p className="text-xs text-slate-600 mb-4 leading-relaxed">
              {t.loginPage.demoDesc}
            </p>

            <div className="space-y-3">
              <div className="p-3.5 rounded-xl bg-white border border-[#E6DCC7]">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-[#0F5132]">Approved Vendor (Lakshmi Devi)</span>
                  <button
                    type="button"
                    onClick={() => fillDemo('vendor', 'lakshmi@vendor.demo', 'Vendor@123')}
                    className="text-xs font-bold px-2.5 py-1 rounded-lg bg-[#E7F5EE] text-[#0F5132] hover:bg-[#D4EDE0]"
                  >
                    {t.loginPage.fillBtn}
                  </button>
                </div>
                <p className="text-[11px] font-mono text-slate-600">
                  lakshmi@vendor.demo / Vendor@123
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-white border border-[#E6DCC7]">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-[#854D0E]">Pending Vendor (Prakash Shetty)</span>
                  <button
                    type="button"
                    onClick={() => fillDemo('vendor', 'prakash@vendor.demo', 'Vendor@123')}
                    className="text-xs font-bold px-2.5 py-1 rounded-lg bg-[#FEF5DC] text-[#854D0E] hover:bg-[#FDE8B4]"
                  >
                    {t.loginPage.fillBtn}
                  </button>
                </div>
                <p className="text-[11px] font-mono text-slate-600">
                  prakash@vendor.demo / Vendor@123
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-white border border-[#E6DCC7]">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-[#991B1B]">Rejected Vendor (Suresh Babu)</span>
                  <button
                    type="button"
                    onClick={() => fillDemo('vendor', 'suresh@vendor.demo', 'Vendor@123')}
                    className="text-xs font-bold px-2.5 py-1 rounded-lg bg-[#FEECEB] text-[#991B1B] hover:bg-[#FAD6D3]"
                  >
                    {t.loginPage.fillBtn}
                  </button>
                </div>
                <p className="text-[11px] font-mono text-slate-600">
                  suresh@vendor.demo / Vendor@123
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#0F3D2E] text-white">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-[#D9F99D]">Municipal Administrator</span>
                  <button
                    type="button"
                    onClick={() => fillDemo('admin', 'admin@vendorconnect.gov.in', 'Admin@123')}
                    className="text-xs font-bold px-2.5 py-1 rounded-lg bg-white text-[#0F3D2E] hover:bg-[#FAF7F0]"
                  >
                    {t.loginPage.fillBtn}
                  </button>
                </div>
                <p className="text-[11px] font-mono text-[#D5E5DD]">
                  admin@vendorconnect.gov.in / Admin@123
                </p>
              </div>
            </div>
          </div>

          <div className="vc-card p-5 bg-white">
            <h3 className="text-sm font-bold text-[#0F3D2E] mb-1">{t.loginPage.customerTitle}</h3>
            <p className="text-xs text-slate-600 leading-relaxed mb-3">
              {t.loginPage.customerDesc}
            </p>
            <Link
              to="/find-vendors"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#14533C] hover:underline"
            >
              {t.loginPage.openDirectory} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
