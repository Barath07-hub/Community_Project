import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Phone, Mail, MapPin } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="bg-[#0B2E23] text-[#E6ECE8] border-t border-[#14533C]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-9 h-9 rounded-lg bg-[#14533C] flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-[#D9F99D]" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">VendorConnect</h3>
                <p className="text-xs text-[#A7C4B8]">{t.brandSub}</p>
              </div>
            </div>
            <p className="text-sm text-[#C3D6CD] leading-relaxed">{t.footer.about}</p>
            <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#14533C]/60 border border-white/10 text-xs text-[#E7F5EE]">
              <span className="inline-block w-2 h-2 rounded-full bg-[#6EE7B7] shrink-0" />
              <span>{t.portalTag}</span>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
              {t.footer.quickLinks}
            </h4>
            <ul className="space-y-2 text-sm text-[#C3D6CD]">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  {t.nav.home}
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  {t.nav.about}
                </Link>
              </li>
              <li>
                <Link to="/find-vendors" className="hover:text-white transition-colors">
                  {t.nav.findVendors}
                </Link>
              </li>
              <li>
                <Link to="/schemes" className="hover:text-white transition-colors">
                  {t.nav.schemes}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
              {t.footer.citizenServices}
            </h4>
            <ul className="space-y-2 text-sm text-[#C3D6CD]">
              <li>
                <Link to="/register" className="hover:text-white transition-colors">
                  {t.hero.registerBtn}
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition-colors">
                  {t.nav.login}
                </Link>
              </li>
              <li>
                <Link to="/login?tab=admin" className="hover:text-white transition-colors">
                  {t.nav.adminDashboard}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  {t.nav.contact}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
              {t.footer.helpDesk}
            </h4>
            <ul className="space-y-2.5 text-sm text-[#C3D6CD]">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#86EFAC] shrink-0 mt-0.5" />
                <span>Municipal Urban Vending Cell, Civic Center Annexe, Bengaluru - 560001</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#86EFAC] shrink-0" />
                <span>1800-425-0199 (Toll-Free Demo Helpline)</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#86EFAC] shrink-0" />
                <span>support@vendorconnect.gov.demo</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#9BB7AA]">
          <p>© {new Date().getFullYear()} VendorConnect Digital Registry. {t.footer.disclaimer}</p>
          <p>Built with React, Tailwind CSS, Node.js & Express</p>
        </div>
      </div>
    </footer>
  );
}
