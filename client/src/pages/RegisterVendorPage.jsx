import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  FileUp,
  ImagePlus,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { VENDOR_CATEGORIES, translateCategory } from '../i18n/translations';
import StatusBadge from '../components/StatusBadge';
import MapLocationPicker from '../components/MapLocationPicker';
import { DEFAULT_CENTER } from '../utils/geo';

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}

function makeSampleDemoDocSvg(name) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="300" viewBox="0 0 480 300">
    <rect width="480" height="300" rx="12" fill="#FAF7F0" stroke="#0F3D2E" stroke-width="3"/>
    <rect width="480" height="52" rx="10" fill="#0F3D2E"/>
    <text x="20" y="33" font-family="Arial" font-size="16" font-weight="700" fill="#FFFFFF">SAMPLE IDENTITY / WARD PROOF</text>
    <text x="20" y="100" font-family="Arial" font-size="15" font-weight="700" fill="#0F3D2E">Applicant: ${name || 'Street Vendor Applicant'}</text>
    <text x="20" y="135" font-family="Arial" font-size="13" fill="#334155">Attached for VendorConnect Demonstration Review</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export default function RegisterVendorPage() {
  const { lang, t } = useLanguage();
  const { saveSession } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    mobile: '',
    email: '',
    password: '',
    businessName: '',
    category: VENDOR_CATEGORIES[0],
    address: '',
    city: 'Bengaluru',
    locality: '',
    description: '',
    operatingHours: '7:00 AM - 8:30 PM',
  });

  const [photoUrl, setPhotoUrl] = useState('');
  const [photoName, setPhotoName] = useState('');
  const [coordinates, setCoordinates] = useState(DEFAULT_CENTER);
  const [docDataUrl, setDocDataUrl] = useState('');
  const [docName, setDocName] = useState('');
  const [docType, setDocType] = useState('Aadhaar / Identity Proof');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successData, setSuccessData] = useState(null);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Vendor photograph must be JPG, PNG, or WebP.');
      return;
    }
    if (file.size > 2.5 * 1024 * 1024) {
      setError('Vendor photograph must be under 2.5 MB.');
      return;
    }
    setError('');
    const dataUrl = await readFileAsDataUrl(file);
    setPhotoUrl(dataUrl);
    setPhotoName(file.name);
  };

  const handleDocUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp', 'application/pdf'].includes(file.type)) {
      setError('Supporting document must be JPG, PNG, WebP, or PDF.');
      return;
    }
    if (file.size > 2.5 * 1024 * 1024) {
      setError('Supporting document must be under 2.5 MB.');
      return;
    }
    setError('');
    const dataUrl = await readFileAsDataUrl(file);
    setDocDataUrl(dataUrl);
    setDocName(file.name);
  };

  const attachDemoDoc = () => {
    setDocDataUrl(makeSampleDemoDocSvg(form.fullName));
    setDocName('Demo_Identity_Proof.svg');
    setError('');
    addToast('Sample demonstration identity document attached.', 'info');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!/^[6-9]\d{9}$/.test(form.mobile.replace(/\D/g, '').slice(-10))) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (form.password.length < 6) {
      setError('Please choose a password with at least 6 characters.');
      return;
    }
    if (!docDataUrl) {
      setError('Please upload an Identity / Supporting Document (or attach the sample demo document).');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.registerVendor({
        ...form,
        coordinates,
        photoUrl: photoUrl || undefined,
        documentDataUrl: docDataUrl,
        documentName: docName,
        documentType: docType,
      });

      saveSession(res.token, res.user, res.vendor);
      setSuccessData(res);
      addToast(`Registration successful! Vendor ID: ${res.vendorId}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (successData) {
    return (
      <div className="py-14">
        <div className="max-w-2xl mx-auto px-4">
          <div className="vc-card p-8 sm:p-10 text-center animate-fade-up">
            <div className="w-16 h-16 rounded-full bg-[#E7F5EE] text-[#0F5132] flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F3D2E]">
              Registration Submitted Successfully!
            </h1>
            <p className="text-sm text-slate-600 mt-2">
              Your business has been registered in the VendorConnect Municipal Digital Registry and is queued for officer verification.
            </p>

            <div className="my-6 p-5 rounded-2xl bg-[#FAF7F0] border border-[#E6DCC7] text-left space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-slate-500">Unique Vendor ID</span>
                <span className="font-mono text-base font-extrabold text-[#0F3D2E] bg-white px-3 py-1 rounded-lg border border-[#D5CAB2]">
                  {successData.vendorId}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-slate-500">Business Name</span>
                <span className="text-sm font-bold text-[#14231D]">
                  {successData.vendor.businessName}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-slate-500">Application Status</span>
                <StatusBadge status={successData.vendor.status} />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => navigate('/vendor/dashboard')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-bold vc-btn-primary"
              >
                Open Vendor Dashboard
                <ArrowRight className="w-4 h-4" />
              </button>
              <Link
                to="/find-vendors"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-bold vc-btn-cream"
              >
                Browse Approved Directory
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-10 sm:py-14">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F3EDE0] border border-[#E6DCC7] text-xs font-bold text-[#0F3D2E] mb-3">
            <ShieldCheck className="w-4 h-4" />
            {t.registerForm.badge}
          </span>
          <h1 className="text-3xl font-extrabold text-[#0F3D2E]">{t.registerForm.title}</h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5">{t.registerForm.subtitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="rounded-xl bg-[#FEECEB] border border-[#F7C2BE] text-[#991B1B] px-4 py-3 text-sm flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Section 1: Personal & Account */}
          <div className="vc-card p-6 sm:p-7 space-y-5">
            <h2 className="text-lg font-bold text-[#0F3D2E] border-b border-[#F3EDE0] pb-3">
              {t.registerForm.personalSection}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#14231D] mb-1.5">
                  {t.registerForm.fullNameLabel}
                </label>
                <input
                  type="text"
                  name="fullName"
                  required
                  value={form.fullName}
                  onChange={handleChange}
                  placeholder={t.registerForm.fullNamePh}
                  className="vc-input"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#14231D] mb-1.5">
                  {t.registerForm.mobileLabel}
                </label>
                <input
                  type="tel"
                  name="mobile"
                  required
                  value={form.mobile}
                  onChange={handleChange}
                  placeholder={t.registerForm.mobilePh}
                  className="vc-input"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#14231D] mb-1.5">
                  {t.registerForm.emailLabel}
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  placeholder="vendor@example.com"
                  className="vc-input"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#14231D] mb-1.5">
                  {t.registerForm.passwordLabel}
                </label>
                <input
                  type="password"
                  name="password"
                  required
                  minLength={6}
                  value={form.password}
                  onChange={handleChange}
                  placeholder={t.registerForm.passwordPh}
                  className="vc-input"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Business & Location */}
          <div className="vc-card p-6 sm:p-7 space-y-5">
            <h2 className="text-lg font-bold text-[#0F3D2E] border-b border-[#F3EDE0] pb-3">
              {t.registerForm.businessSection}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#14231D] mb-1.5">
                  {t.registerForm.businessNameLabel}
                </label>
                <input
                  type="text"
                  name="businessName"
                  required
                  value={form.businessName}
                  onChange={handleChange}
                  placeholder={t.registerForm.businessNamePh}
                  className="vc-input"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#14231D] mb-1.5">
                  {t.registerForm.categoryLabel}
                </label>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  className="vc-input"
                >
                  {VENDOR_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {translateCategory(c, lang)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#14231D] mb-1.5">
                  {t.registerForm.addressLabel}
                </label>
                <input
                  type="text"
                  name="address"
                  required
                  value={form.address}
                  onChange={handleChange}
                  placeholder={t.registerForm.addressPh}
                  className="vc-input"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#14231D] mb-1.5">
                  {t.registerForm.cityLabel}
                </label>
                <input
                  type="text"
                  name="city"
                  required
                  value={form.city}
                  onChange={handleChange}
                  placeholder={t.registerForm.cityPh}
                  className="vc-input"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#14231D] mb-1.5">
                  {t.registerForm.localityLabel}
                </label>
                <input
                  type="text"
                  name="locality"
                  required
                  value={form.locality}
                  onChange={handleChange}
                  placeholder={t.registerForm.localityPh}
                  className="vc-input"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#14231D] mb-1.5">
                  {t.registerForm.hoursLabel}
                </label>
                <input
                  type="text"
                  name="operatingHours"
                  required
                  value={form.operatingHours}
                  onChange={handleChange}
                  placeholder={t.registerForm.hoursPh}
                  className="vc-input"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#14231D] mb-1.5">
                  {t.registerForm.descLabel}
                </label>
                <textarea
                  name="description"
                  rows={3}
                  required
                  value={form.description}
                  onChange={handleChange}
                  placeholder={t.registerForm.descPh}
                  className="vc-input"
                />
              </div>

              <div className="sm:col-span-2 pt-2">
                <MapLocationPicker
                  value={coordinates}
                  onChange={setCoordinates}
                  addressQuery={[form.address, form.locality, form.city].filter(Boolean).join(', ')}
                  onReverseGeocode={(rev) => {
                    setForm((prev) => ({
                      ...prev,
                      address: prev.address || rev.address || prev.address,
                      locality: prev.locality || rev.locality || prev.locality,
                      city: rev.city || prev.city,
                    }));
                  }}
                />
              </div>
            </div>
          </div>

          {/* Section 3: Uploads */}
          <div className="vc-card p-6 sm:p-7 space-y-5">
            <h2 className="text-lg font-bold text-[#0F3D2E] border-b border-[#F3EDE0] pb-3">
              {t.registerForm.documentsSection}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Photo Upload */}
              <div className="p-4 rounded-xl bg-[#FAF7F0] border border-dashed border-[#C7B99D]">
                <label className="block text-xs font-bold text-[#0F3D2E] mb-2">
                  {t.registerForm.photoLabel}
                </label>
                <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-[#D5CAB2] text-xs font-bold text-[#0F3D2E] hover:bg-[#F3EDE0]">
                  <ImagePlus className="w-4 h-4" />
                  <span>{photoName ? t.registerForm.changePhoto : t.registerForm.selectPhoto}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
                {photoName && <p className="text-xs text-[#14533C] font-semibold mt-2">{photoName}</p>}
                {photoUrl && (
                  <img
                    src={photoUrl}
                    alt="Preview"
                    className="mt-3 w-full h-32 object-cover rounded-lg border border-[#E6DCC7]"
                  />
                )}
                {!photoUrl && (
                  <p className="text-[11px] text-slate-500 mt-2">
                    {t.registerForm.photoHint}
                  </p>
                )}
              </div>

              {/* Document Upload */}
              <div className="p-4 rounded-xl bg-[#FAF7F0] border border-dashed border-[#C7B99D] space-y-3">
                <div>
                  <label className="block text-xs font-bold text-[#0F3D2E] mb-1.5">
                    {t.registerForm.docTypeLabel}
                  </label>
                  <select
                    value={docType}
                    onChange={(e) => setDocType(e.target.value)}
                    className="vc-input text-xs py-2"
                  >
                    <option value="Aadhaar / Identity Proof">Aadhaar / Identity Proof</option>
                    <option value="Ward Vending Survey Slip">Ward Vending Survey Slip</option>
                    <option value="Voter ID / Address Proof">Voter ID / Address Proof</option>
                    <option value="FSSAI / Hygiene Certificate">FSSAI / Hygiene Certificate</option>
                  </select>
                </div>

                <div className="flex flex-wrap gap-2">
                  <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-[#D5CAB2] text-xs font-bold text-[#0F3D2E] hover:bg-[#F3EDE0]">
                    <FileUp className="w-4 h-4" />
                    <span>{docName ? t.registerForm.replaceDoc : t.registerForm.uploadDoc}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      onChange={handleDocUpload}
                      className="hidden"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={attachDemoDoc}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#E7F5EE] text-[#0F5132] text-xs font-bold hover:bg-[#D4EDE0]"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {t.registerForm.attachDemoDoc}
                  </button>
                </div>

                {docName ? (
                  <p className="text-xs text-[#0F5132] font-bold">Attached: {docName}</p>
                ) : (
                  <p className="text-[11px] text-slate-500">
                    {t.registerForm.docHint}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-slate-500">
              {t.registerForm.alreadyReg}{' '}
              <Link to="/login" className="font-bold text-[#14533C] hover:underline">
                {t.registerForm.signInDash}
              </Link>
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl text-sm font-bold vc-btn-primary disabled:opacity-60"
            >
              {submitting ? t.registerForm.submitting : t.registerForm.submit}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
