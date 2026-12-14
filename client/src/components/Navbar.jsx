import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShieldCheck, Menu, X, Globe, LogOut, LayoutDashboard, UserCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';

export default function Navbar() {
  const { lang, setLang, t } = useLanguage();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = [
    { to: '/', label: t.nav.home },
    { to: '/about', label: t.nav.about },
    { to: '/find-vendors', label: t.nav.findVendors },
    { to: '/register', label: t.nav.register },
    { to: '/schemes', label: t.nav.schemes },
    { to: '/contact', label: t.nav.contact },
  ];

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E6DCC7]">
      {/* Top Municipal Utility Bar */}
      <div className="bg-[#0B2E23] text-[#F3EDE0] text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-[#6EE7B7]" />
            <span className="font-medium tracking-wide">{t.portalTag}</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="inline-flex items-center gap-1 bg-[#14533C] rounded-md p-0.5 border border-white/15">
              <Globe className="w-3.5 h-3.5 ml-1.5 text-[#A7F3D0]" />
              <button
                onClick={() => setLang('en')}
                className={`px-2 py-0.5 rounded text-xs font-semibold transition-colors ${
                  lang === 'en' ? 'bg-white text-[#0B2E23]' : 'text-[#E7F5EE] hover:text-white'
                }`}
              >
                English
              </button>
              <button
                onClick={() => setLang('kn')}
                className={`px-2 py-0.5 rounded text-xs font-semibold transition-colors ${
                  lang === 'kn' ? 'bg-white text-[#0B2E23]' : 'text-[#E7F5EE] hover:text-white'
                }`}
              >
                ಕನ್ನಡ
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-[#0F3D2E] text-white flex items-center justify-center shadow-sm group-hover:bg-[#14533C] transition-colors">
              <ShieldCheck className="w-6 h-6 text-[#D9F99D]" />
            </div>
            <div>
              <span className="block text-lg font-extrabold tracking-tight text-[#0F3D2E] leading-none">
                VendorConnect
              </span>
              <span className="block text-[11px] font-medium text-[#52695F] mt-0.5">
                {t.brandSub}
              </span>
            </div>
          </Link>

          {/* Desktop Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#F3EDE0] text-[#0F3D2E]'
                      : 'text-[#31473E] hover:bg-[#FAF7F0] hover:text-[#0F3D2E]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Desktop Right Actions */}
          <div className="hidden lg:flex items-center gap-2.5">
            <NotificationBell />
            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  to={user.role === 'admin' ? '/admin/dashboard' : '/vendor/dashboard'}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold vc-btn-primary"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  {user.role === 'admin' ? t.nav.adminDashboard : t.nav.vendorDashboard}
                </Link>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-semibold vc-btn-cream"
                  title={t.nav.logout}
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden xl:inline">{t.nav.logout}</span>
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold vc-btn-primary"
              >
                <UserCheck className="w-4 h-4" />
                {t.nav.login}
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-2 lg:hidden">
            <NotificationBell />
            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="p-2 rounded-lg text-[#0F3D2E] hover:bg-[#F3EDE0]"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E6DCC7] bg-[#FAF7F0] px-4 py-4 space-y-1.5">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block px-3.5 py-2.5 rounded-lg text-sm font-semibold ${
                  isActive ? 'bg-[#0F3D2E] text-white' : 'text-[#14231D] hover:bg-[#EFE7D6]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="pt-2 border-t border-[#E6DCC7] flex flex-col gap-2">
            {user ? (
              <>
                <Link
                  to={user.role === 'admin' ? '/admin/dashboard' : '/vendor/dashboard'}
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-lg text-sm font-semibold vc-btn-primary"
                >
                  {user.role === 'admin' ? t.nav.adminDashboard : t.nav.vendorDashboard}
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full text-center px-4 py-2.5 rounded-lg text-sm font-semibold vc-btn-cream"
                >
                  {t.nav.logout}
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="w-full text-center px-4 py-2.5 rounded-lg text-sm font-semibold vc-btn-primary"
              >
                {t.nav.login}
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
